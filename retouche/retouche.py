#!/usr/bin/env python3
"""Retouche physique automatique : visage affiné, joues creusées, dos en V, abdos plus visibles.

Usage :
    python3 retouche/retouche.py photo.jpg                  # -> photo_retouche.jpg + photo_avant_apres.jpg
    python3 retouche/retouche.py photo.jpg --force 1.5      # plus marqué (0 = rien, 1 = naturel, 2 = fort)
    python3 retouche/retouche.py photo.jpg --visage 1.2 --taille 0.8 --abdos 1.5 --debug

Tout est basé sur la détection du visage (478 points) et du corps (33 points + silhouette),
puis sur des déformations douces (type « fluidité » Photoshop) et un modelage ombre/lumière
qui s'appuie sur la lumière réelle de la photo, pour rester crédible.
"""
import argparse
import os
import sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(HERE, "models")
MODEL_URLS = {
    "face_landmarker.task": "face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
    "pose_landmarker_full.task": "pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task",
    "selfie_multiclass_256x256.tflite": "image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite",
}

# Contour bas du visage (côté gauche de l'image puis côté droit), du haut de la joue vers le menton.
JAW_L = [93, 132, 58, 172, 136, 150, 149, 176, 148]
JAW_R = [323, 361, 288, 397, 365, 379, 378, 400, 377]
# Poids de l'affinage le long du contour : joues -> mâchoire -> menton.
JAW_W = [0.3, 0.9, 1.0, 1.0, 0.9, 0.7, 0.5, 0.3, 0.15]  # pommette gardée, creux en dessous
# Mâchoire carrée et fine : joues creusées, angle de la mâchoire gardé, ligne droite jusqu'au menton.
JAW_W_CARRE = [0.6, 1.0, 0.7, 0.45, 0.6, 0.6, 0.5, 0.3, 0.1]


# ----------------------------------------------------------------------------- utilitaires
def ensure_models():
    import urllib.request

    os.makedirs(MODELS, exist_ok=True)
    for name, path in MODEL_URLS.items():
        dst = os.path.join(MODELS, name)
        if not os.path.exists(dst):
            print(f"Téléchargement du modèle {name}…", file=sys.stderr)
            urllib.request.urlretrieve("https://storage.googleapis.com/mediapipe-models/" + path, dst)


def load_image(path):
    img = cv2.imread(path, cv2.IMREAD_COLOR)  # applique l'orientation EXIF
    if img is None:
        try:  # HEIC / formats exotiques
            from PIL import Image, ImageOps

            try:
                import pillow_heif

                pillow_heif.register_heif_opener()
            except ImportError:
                pass
            pil = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
            img = cv2.cvtColor(np.array(pil), cv2.COLOR_RGB2BGR)
        except Exception as e:  # noqa: BLE001
            sys.exit(f"Impossible de lire l'image {path} : {e}")
    return img


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


class Warp:
    """Champ de déplacement accumulé (pousser une zone d'un vecteur v avec un rayon gaussien)."""

    def __init__(self, h, w):
        self.h, self.w = h, w
        self.d = np.zeros((h, w, 2), np.float32)

    def push(self, c, v, sigma):
        cx, cy = float(c[0]), float(c[1])
        r = int(3 * sigma)
        x0, x1 = max(0, int(cx - r)), min(self.w, int(cx + r) + 1)
        y0, y1 = max(0, int(cy - r)), min(self.h, int(cy + r) + 1)
        if x0 >= x1 or y0 >= y1:
            return
        xs = np.arange(x0, x1, dtype=np.float32) - cx
        ys = np.arange(y0, y1, dtype=np.float32) - cy
        g = np.exp(-(ys[:, None] ** 2 + xs[None, :] ** 2) / (2 * sigma * sigma))
        self.d[y0:y1, x0:x1, 0] += g * v[0]
        self.d[y0:y1, x0:x1, 1] += g * v[1]

    def push_set(self, centers, vecs, sigma):
        centers, vecs = np.asarray(centers, np.float32), np.asarray(vecs, np.float32)
        r = 3 * sigma
        x0, y0 = np.maximum(0, (centers.min(0) - r).astype(int))
        x1 = min(self.w, int(centers[:, 0].max() + r) + 1)
        y1 = min(self.h, int(centers[:, 1].max() + r) + 1)
        if x0 >= x1 or y0 >= y1:
            return
        xs = np.arange(x0, x1, dtype=np.float32)
        ys = np.arange(y0, y1, dtype=np.float32)
        num = np.zeros((y1 - y0, x1 - x0, 2), np.float32)
        den = np.zeros((y1 - y0, x1 - x0), np.float32)
        for c, v in zip(centers, vecs):
            g = np.exp(-((ys[:, None] - c[1]) ** 2 + (xs[None, :] - c[0]) ** 2) / (2 * sigma * sigma))
            num += g[..., None] * v
            den += g
        self.d[y0:y1, x0:x1] += num / np.maximum(den, 1.0)[..., None]

    def apply(self, img):
        if not np.any(self.d):
            return img
        gx, gy = np.meshgrid(np.arange(self.w, dtype=np.float32), np.arange(self.h, dtype=np.float32))
        return cv2.remap(img, gx - self.d[..., 0], gy - self.d[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

    def apply_mask(self, m):
        if not np.any(self.d):
            return m
        gx, gy = np.meshgrid(np.arange(self.w, dtype=np.float32), np.arange(self.h, dtype=np.float32))
        return cv2.remap(m, gx - self.d[..., 0], gy - self.d[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def adjust_luma(img, gain):
    """Multiplie la luminance (canal L en Lab) par `gain` (carte HxW), couleurs préservées."""
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    lab[..., 0] = np.clip(lab[..., 0] * gain, 0, 255)
    return cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)


def soft_line_mask(shape, pts, thickness, blur):
    m = np.zeros(shape[:2], np.float32)
    pts = np.round(np.asarray(pts)).astype(np.int32)
    cv2.polylines(m, [pts], False, 1.0, max(1, int(thickness)), cv2.LINE_AA)
    k = int(blur) * 6 + 1
    return cv2.GaussianBlur(m, (k, k), blur)


# ----------------------------------------------------------------------------- détection
def refine_face(img, F):
    """Moyenne des points du visage sur plusieurs recadrages : mesure beaucoup plus stable."""
    import mediapipe as mp
    from mediapipe.tasks import python as mpt
    from mediapipe.tasks.python import vision

    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    h, w = img.shape[:2]
    fw = float(np.linalg.norm(F[234] - F[454]))
    c = F[1]
    sets = [F]
    opts = vision.FaceLandmarkerOptions(
        base_options=mpt.BaseOptions(model_asset_path=os.path.join(MODELS, "face_landmarker.task")), num_faces=3,
        min_face_detection_confidence=0.3, min_face_presence_confidence=0.3,
    )
    with vision.FaceLandmarker.create_from_options(opts) as fdet:
        for k, dx, dy in ((1.4, 0, 0), (1.8, 0.1, 0), (1.8, -0.1, 0), (2.3, 0, 0.1), (3.0, 0, 0)):
            x0, y0 = max(0, int(c[0] - k * fw + dx * fw)), max(0, int(c[1] - k * fw + dy * fw))
            x1, y1 = min(w, int(c[0] + k * fw + dx * fw)), min(h, int(c[1] + k * fw + dy * fw))
            x1, y1 = x0 + (x1 - x0) // 4 * 4, y0 + (y1 - y0) // 4 * 4
            if x1 - x0 < 40 or y1 - y0 < 40:
                continue
            buf = np.ascontiguousarray(rgb[y0:y1, x0:x1])
            res = fdet.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=buf))
            for lm in res.face_landmarks:
                G = np.array([[p.x * (x1 - x0) + x0, p.y * (y1 - y0) + y0] for p in lm], np.float32)
                if np.all(np.isfinite(G)) and np.linalg.norm(G[1] - c) < 0.25 * fw:
                    sets.append(G)
                    break
    return np.median(np.stack(sets), 0).astype(np.float32)


def detect(img, cible="auto"):
    import mediapipe as mp
    from mediapipe.tasks import python as mpt
    from mediapipe.tasks.python import vision

    ensure_models()
    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    mpimg = mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(rgb))
    h, w = img.shape[:2]

    opts = vision.PoseLandmarkerOptions(
        base_options=mpt.BaseOptions(model_asset_path=os.path.join(MODELS, "pose_landmarker_full.task")),
        output_segmentation_masks=True, num_poses=4,
    )
    with vision.PoseLandmarker.create_from_options(opts) as det:
        r = det.detect(mpimg)
        poses = [np.array([[p.x * w, p.y * h] for p in lm], np.float32) for lm in r.pose_landmarks]
        vises = [np.array([p.visibility for p in lm], np.float32) for lm in r.pose_landmarks]
        pmasks = [m.numpy_view().astype(np.float32).reshape(h, w) for m in (r.segmentation_masks or [])]

    opts = vision.FaceLandmarkerOptions(
        base_options=mpt.BaseOptions(model_asset_path=os.path.join(MODELS, "face_landmarker.task")), num_faces=6,
        min_face_detection_confidence=0.3, min_face_presence_confidence=0.3,
    )
    faces = []

    def add_faces(x0, y0, x1, y1, fdet):
        x0, y0, x1, y1 = max(0, int(x0)), max(0, int(y0)), min(w, int(x1)), min(h, int(y1))
        x1, y1 = x0 + (x1 - x0) // 4 * 4, y0 + (y1 - y0) // 4 * 4  # largeur multiple de 4 (sinon plantage)
        if x1 - x0 < 40 or y1 - y0 < 40:
            return
        buf = np.ascontiguousarray(rgb[y0:y1, x0:x1])
        crop = mp.Image(image_format=mp.ImageFormat.SRGB, data=buf)
        for lm in fdet.detect(crop).face_landmarks:
            F = np.array([[p.x * (x1 - x0) + x0, p.y * (y1 - y0) + y0] for p in lm], np.float32)
            fw = np.linalg.norm(F[234] - F[454])
            if not np.all(np.isfinite(F)) or fw < 16:
                continue
            if all(np.linalg.norm(G[1] - F[1]) > 0.4 * fw for G in faces):
                faces.append(F)

    with vision.FaceLandmarker.create_from_options(opts) as fdet:
        add_faces(0, 0, w, h, fdet)
        # Visages ratés sur l'image entière : on recherche autour de chaque tête puis par moitiés d'image.
        for P in poses:
            size = max(3.0 * np.linalg.norm(P[7] - P[8]), 0.9 * np.linalg.norm(P[11] - P[12]), 64)
            add_faces(P[0][0] - size, P[0][1] - size, P[0][0] + size, P[0][1] + size, fdet)
        add_faces(0, 0, 0.6 * w, h, fdet)
        add_faces(0.4 * w, 0, w, h, fdet)

    opts = vision.ImageSegmenterOptions(
        base_options=mpt.BaseOptions(model_asset_path=os.path.join(MODELS, "selfie_multiclass_256x256.tflite")),
        output_category_mask=True,
    )
    with vision.ImageSegmenter.create_from_options(opts) as det:
        cat = det.segment(mpimg).category_mask.numpy_view().reshape(h, w).copy()  # copie : mémoire libérée après

    # Choix de la personne à retoucher.
    def pick(items, xkey, size):
        if not items:
            return None
        sizes = np.array([size(i) for i in items])
        main = [k for k in range(len(items)) if sizes[k] >= 0.6 * sizes.max()]  # pas l'arrière-plan
        if cible == "gauche":
            return min(main, key=lambda k: xkey(items[k]))
        if cible == "droite":
            return max(main, key=lambda k: xkey(items[k]))
        return int(np.argmax([size(i) for i in items]))  # auto : la plus grande

    fi = pick(faces, lambda F: F[1][0], lambda F: np.linalg.norm(F[234] - F[454]))
    if fi is not None and poses:
        pi = int(np.argmin([np.linalg.norm(P[0] - faces[fi][1]) for P in poses]))
    else:
        pi = pick(poses, lambda P: P[0][0], lambda P: np.linalg.norm(P[11] - P[12]))
        if pi is not None and faces:
            fi = int(np.argmin([np.linalg.norm(F[1] - poses[pi][0]) for F in faces]))

    if fi is not None:
        faces[fi] = refine_face(img, faces[fi])
    other = np.zeros((h, w), np.float32)
    for i, m in enumerate(pmasks):
        if i != pi:
            other = np.maximum(other, (m > 0.5).astype(np.float32))
    for i, F in enumerate(faces):
        if i != fi:
            hull = cv2.convexHull(np.clip(F, [-w, -h], [2 * w, 2 * h]).astype(np.int32))
            cv2.fillPoly(other, [hull], 1.0)
    seg_person = (cat != 0).astype(np.float32)
    alone = len(faces) <= 1 and len(poses) <= 1
    if not alone:
        other = np.maximum(other, split_people(h, w, faces, poses, fi, pi, seg_person, pmasks))
    if pi is not None and pi < len(pmasks):
        person = (pmasks[pi] > 0.5).astype(np.float32)
        if alone:
            person = np.maximum(person, seg_person)
    else:
        person = seg_person * (1 - other)
    if not alone:
        person = person * (1 - other)
    keep = 1 - other
    return {
        "face": faces[fi] if fi is not None else None,
        "pose": poses[pi] if pi is not None else None,
        "vis": vises[pi] if pi is not None else None,
        "person": person,
        "skin": (cat == 2).astype(np.float32) * keep,
        "face_skin": (cat == 3).astype(np.float32) * keep,
        "other": other,
        "count": max(len(faces), len(poses)),
    }


SKELETON = [(11, 23), (12, 24), (11, 12), (23, 24), (11, 13), (13, 15), (12, 14), (14, 16), (0, 11), (0, 12),
            (23, 25), (24, 26)]


def skeleton_points(P=None, F=None, away=0.0):
    """Points qui représentent le corps d'une personne (squelette détecté, sinon estimé sous le visage)."""
    pts = []
    if P is not None:
        for a, b in SKELETON:
            for t in np.linspace(0, 1, 12):
                pts.append(P[a] * (1 - t) + P[b] * t)
    if F is not None:
        c, fw = F[1], float(np.linalg.norm(F[234] - F[454]))
        pts += [F[i] for i in range(0, len(F), 8)]
        if P is None:  # corps estimé : colonne sous le visage + épaule côté extérieur
            for k in np.arange(0.6, 12, 0.25):
                pts.append(c + np.array([0, k * fw], np.float32))
                if away and k >= 1.3:
                    pts.append(c + np.array([away * 1.0 * fw, k * fw], np.float32))
    return np.array(pts, np.float32)


def split_people(h, w, faces, poses, fi, pi, seg_person, pmasks):
    """Partage la silhouette entre les personnes (chaque pixel va au squelette le plus proche)."""
    sc = 4
    hs, ws = (h + sc - 1) // sc, (w + sc - 1) // sc
    tgt_x = faces[fi][1][0] if fi is not None else poses[pi][0][0]
    people = [skeleton_points(poses[pi] if pi is not None else None, faces[fi] if fi is not None else None)]
    used = {pi}
    for j, F in enumerate(faces):
        if j == fi:
            continue
        fw = float(np.linalg.norm(F[234] - F[454]))
        cand = [k for k, P in enumerate(poses) if k not in used and np.linalg.norm(P[0] - F[1]) < 0.8 * fw]
        P = poses[cand[0]] if cand else None
        if cand:
            used.add(cand[0])
        people.append(skeleton_points(P, F, away=float(np.sign(F[1][0] - tgt_x))))
    for k, P in enumerate(poses):
        if k not in used:
            people.append(skeleton_points(P))
    dists = []
    for pts in people:
        m = np.full((hs, ws), 255, np.uint8)
        for p in pts / sc:
            x, y = int(p[0]), int(p[1])
            if 0 <= x < ws and 0 <= y < hs:
                m[y, x] = 0
        dists.append(cv2.distanceTransform(m, cv2.DIST_L2, 5))
    owner = np.argmin(np.stack(dists), 0)
    others = cv2.resize((owner != 0).astype(np.float32), (w, h), interpolation=cv2.INTER_NEAREST)
    union = seg_person.copy()
    for m in pmasks:
        union = np.maximum(union, (m > 0.5).astype(np.float32))
    return union * others



def straight_lines_mask(img, person):
    """Masque doux des longues lignes droites du décor (hors silhouette) à ne pas courber."""
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(cv2.GaussianBlur(gray, (5, 5), 0), 40, 120)
    lines = cv2.HoughLinesP(edges, 1, np.pi / 360, threshold=60, minLineLength=int(0.08 * min(h, w)), maxLineGap=6)
    m = np.zeros((h, w), np.float32)
    if lines is None:
        return m
    body = cv2.dilate((person > 0.5).astype(np.uint8), np.ones((5, 5), np.uint8))
    for x0, y0, x1, y1 in lines.reshape(-1, 4):
        n = max(abs(x1 - x0), abs(y1 - y0)) + 1
        xs, ys = np.linspace(x0, x1, n).astype(int), np.linspace(y0, y1, n).astype(int)
        if body[ys.clip(0, h - 1), xs.clip(0, w - 1)].mean() > 0.3:  # bord du corps : pas une ligne du décor
            continue
        cv2.line(m, (int(x0), int(y0)), (int(x1), int(y1)), 1.0, 3)
    sig = 0.006 * max(h, w) + 1
    m = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)), (0, 0), sig)
    return np.clip(m * 2.5, 0, 1)


def blocked(other, p, direction, dists):
    """Vrai si une autre personne se trouve juste à l'extérieur du contour (on ne pousse pas vers elle)."""
    h, w = other.shape
    for d in dists:
        q = p + direction * d
        x, y = int(q[0]), int(q[1])
        if 0 <= x < w and 0 <= y < h and other[y, x] > 0.5:
            return True
    return False


# ----------------------------------------------------------------------------- visage
def yaw_ratio(F):
    """Rotation de la tête : distance nez-bord gauche / nez-bord droit (1 = de face)."""
    return float(np.linalg.norm(F[1] - F[234]) / (np.linalg.norm(F[1] - F[454]) + 1e-6))


def face_geometry(F):
    top, chin = F[10], F[152]
    axis = chin - top
    axis /= np.linalg.norm(axis) + 1e-6
    normal = np.array([-axis[1], axis[0]], np.float32)
    width = float(np.linalg.norm(F[234] - F[454]))
    return top, axis, normal, width


PAIRS = [(234, 454)] + list(zip(JAW_L, JAW_R))
# Poids de l'alignement par hauteur : joues/mâchoire pleinement, menton moins (sinon menton pointu)
PAIR_W = [1.0, 1.0, 1.0, 1.0, 1.0, 0.9, 0.7, 0.5, 0.4, 0.3]
PROFILE = os.path.join(HERE, "profils", "visage.json")


def face_profile(F):
    """Largeurs du visage à chaque hauteur (pommettes -> menton), divisées par l'écart entre les yeux."""
    eyes = float(np.linalg.norm(F[33] - F[263]))
    return [float(np.linalg.norm(F[a] - F[b]) / eyes) for a, b in PAIRS]


def load_profile(path):
    """Charge (ou crée à partir d'une photo) le profil de visage de référence."""
    import json

    ref_img = os.path.join(os.path.dirname(PROFILE), "reference.jpg")
    if path and not path.lower().endswith(".json"):
        img = load_image(path)
        F = detect(img, REF_CIBLE)["face"]
        if F is None:
            sys.exit(f"Aucun visage trouvé sur la photo de référence {path}")
        os.makedirs(os.path.dirname(PROFILE), exist_ok=True)
        cv2.imwrite(ref_img, img, [cv2.IMWRITE_JPEG_QUALITY, 95])
        with open(PROFILE, "w") as f:
            json.dump({"largeurs": face_profile(F), "points": F.tolist()}, f)
    path = path if path and path.lower().endswith(".json") else PROFILE
    if not os.path.exists(path):
        return None
    with open(path) as f:
        data = json.load(f)
    ref = {"largeurs": data["largeurs"], "F": np.array(data["points"], np.float32)}
    ref["img"] = load_image(ref_img) if os.path.exists(ref_img) else None
    return ref


REF_CIBLE = "gauche"


def warp_face_to_profile(warp, F, ref, s, other, max_slim=0.16, gain=1.9):
    # gain : le détecteur de points sous-estime de moitié environ les changements du contour (calibré par test)
    ref = ref["largeurs"]
    """Rapproche le contour du visage de celui de la photo de référence (on ne fait qu'affiner)."""
    top, axis, normal, fw = face_geometry(F)
    cur = face_profile(F)
    sigma = 0.10 * fw
    pts, vecs, report = [], [], []
    for (a, b), rw, cw, lw in zip(PAIRS, ref, cur, PAIR_W):
        slim = float(np.clip(1 - rw / cw, 0, max_slim)) * s * lw
        report.append(slim)
        for idx in (a, b):
            p = F[idx]
            sd = float(np.dot(p - top, normal))
            inward = -np.sign(sd) * normal
            k = 0.3 if blocked(other, p, -inward, [0.06 * fw, 0.14 * fw, 0.24 * fw]) else 1.0
            pts.append(p + inward * 0.3 * sigma)
            mag = min(slim * 0.5 * float(np.linalg.norm(F[a] - F[b])) * gain, 0.08 * fw)  # plafond anti-déformation
            vecs.append(inward * mag * k)
    warp.push_set(pts, vecs, sigma)
    return report


def warp_face(warp, F, s, other, weights=None):
    top, axis, normal, fw = face_geometry(F)
    sigma = 0.11 * fw
    for side in (JAW_L, JAW_R):
        for idx, wgt in zip(side, weights or JAW_W):
            p = F[idx]
            sd = float(np.dot(p - top, normal))
            inward = -np.sign(sd) * normal
            if blocked(other, p, -inward, [0.06 * fw, 0.14 * fw, 0.24 * fw]):
                wgt *= 0.3
            mag = 0.045 * fw * wgt * s
            # Centre légèrement à l'intérieur du visage : le contour est tiré, le décor bouge peu.
            warp.push(p + inward * 0.35 * sigma, inward * mag, sigma)
    # Menton un peu plus fin/défini : légère remontée de la zone sous-mentonnière.
    warp.push(F[152] + axis * 0.06 * fw, -axis * 0.02 * fw * s, 0.12 * fw)


def multiply_shadow(img, alpha):
    """Ombre réaliste : fondu « produit » de la peau sur elle-même (garde teinte, saturation et grain)."""
    f = img.astype(np.float32)
    a = alpha[..., None]
    return np.clip(f * (1 - a) + (f * f / 255.0) * a, 0, 255).round().astype(np.uint8)


def cheek_hollow_mask(shape, F, fw, sides=(0, 1)):
    """Creux sous la pommette : dégradé partant du bord du visage, qui s'efface vers la bouche."""
    h, w = shape[:2]
    m = np.zeros((h, w), np.float32)
    nose = F[1]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    for i, (top, mid, low, mouth) in enumerate(((93, 132, 58, 61), (323, 361, 288, 291))):
        if i not in sides:
            continue
        inset = lambda p, k: p + (nose - p) * k  # noqa: E731
        a = inset(F[top] * 0.55 + F[mid] * 0.45, 0.05)  # sous la pommette, au bord
        b = inset(F[mid] * 0.35 + F[low] * 0.65, 0.05)  # vers l'angle de la mâchoire
        edge = (a + b) / 2
        tip = edge + (F[mouth] - edge) * 0.45  # s'arrête avant le sillon du sourire
        tri = np.zeros((h, w), np.float32)
        cv2.fillConvexPoly(tri, np.round([a, tip, b]).astype(np.int32), 1.0, cv2.LINE_AA)
        d = np.hypot(xx - tip[0], yy - tip[1]) / (np.linalg.norm(edge - tip) + 1e-6)
        m = np.maximum(m, tri * np.clip(d, 0, 1) ** 1.3)
    return cv2.GaussianBlur(m, (0, 0), 0.055 * fw)


def cheek_zone(shape, F, fw):
    """Zone des joues (sous la pommette jusqu'à la mâchoire), hors yeux, nez et bouche."""
    m = np.zeros(shape[:2], np.float32)
    for top, mid, low, jaw, mouth in ((93, 132, 58, 172, 61), (323, 361, 288, 397, 291)):
        M = F[mouth]
        poly = [F[top], F[mid], F[low], F[jaw], F[jaw] + (M - F[jaw]) * 0.45,
                F[mid] + (M - F[mid]) * 0.6, F[top] + (M - F[top]) * 0.45]
        cv2.fillPoly(m, [np.round(poly).astype(np.int32)], 1.0, cv2.LINE_AA)
    return cv2.GaussianBlur(m, (0, 0), 0.05 * fw)


def transfer_cheek_shading(img, F, face_skin, body_skin, ref, s):
    """Reporte le relief ombre/lumière des joues de la photo de référence (recalé sur les points du visage)."""
    if ref is None or ref.get("img") is None:
        return img
    h, w = img.shape[:2]
    RF, Rimg = ref["F"], ref["img"]
    fw = float(np.linalg.norm(F[234] - F[454]))
    rfw = float(np.linalg.norm(RF[234] - RF[454]))
    M, _ = cv2.estimateAffine2D(RF, F)
    if M is None:
        return img

    def norm_luma(im, pts, width):
        L = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32)
        Ls = cv2.GaussianBlur(L, (0, 0), 0.03 * width)
        mask = np.zeros(L.shape, np.uint8)
        cv2.fillPoly(mask, [cv2.convexHull(pts.astype(np.int32))], 1)
        return Ls / max(float(np.median(Ls[mask > 0])), 1.0)

    nr = cv2.warpAffine(norm_luma(Rimg, RF, rfw), M, (w, h), flags=cv2.INTER_LINEAR, borderValue=1.0)
    nc = norm_luma(img, F, fw)
    ratio = nr / np.maximum(nc, 1e-3)
    zone = cheek_zone(img.shape, F, fw) * cv2.GaussianBlur(face_skin, (0, 0), 0.02 * fw)
    _, axis, _, _ = face_geometry(F)
    jaw = [F[i] + axis * 0.05 * fw for i in JAW_L[2:][::-1] + [152] + JAW_R[2:]]
    neck = cv2.GaussianBlur(body_skin * (1 - face_skin), (0, 0), 0.02 * fw)  # cou uniquement, jamais la joue
    jaw_zone = soft_line_mask(img.shape, jaw, 0.10 * fw, 0.05 * fw) * neck
    dark = (1 - np.clip(ratio, 0.86, 1.0)) * zone  # joues : 14 % max
    dark = np.maximum(dark, (1 - np.clip(ratio, 0.88, 1.0)) * jaw_zone)  # sous la mâchoire : 12 % max
    dark = cv2.GaussianBlur(dark * min(s, 1.5), (0, 0), 0.03 * fw)
    # assombrissement en fondu « produit » : la peau fonce en gardant sa couleur (pas de gris)
    L = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32) / 255.0
    alpha = np.clip(dark / np.maximum(1 - L, 0.15), 0, 0.9)
    return multiply_shadow(img, alpha)


def shade_face(img, F, face_skin, body_skin, s, sides=(0, 1)):
    _, axis, normal, fw = face_geometry(F)
    face_m = cv2.GaussianBlur(face_skin, (0, 0), 0.02 * fw)

    # Joues creusées : ombre douce et large sous la pommette (pas de trait, pas de reflet ajouté).
    hollow = cheek_hollow_mask(img.shape, F, fw, sides)
    hollow /= max(hollow.max(), 1e-6)
    alpha = 0.40 * s * hollow * face_m

    # Mâchoire plus nette : légère ombre portée juste sous la ligne de mâchoire (sur le cou).
    jaw = [F[i] for i in JAW_L[3:][::-1]] + [F[152]] + [F[i] for i in JAW_R[3:]]
    jaw = [p + axis * 0.05 * fw for p in jaw]
    jm = soft_line_mask(img.shape, jaw, 0.07 * fw, 0.05 * fw)
    neck_m = cv2.GaussianBlur(body_skin * (1 - face_skin), (0, 0), 0.02 * fw)  # cou seulement, pas la joue
    alpha = np.maximum(alpha, 0.30 * s * jm * neck_m)
    return multiply_shadow(img, np.clip(alpha, 0, 0.8))


# ----------------------------------------------------------------------------- corps
def body_geometry(P, vis, h, w):
    if P is None:
        return None
    ls, rs, lh, rh = P[11], P[12], P[23], P[24]
    if min(vis[11], vis[12]) < 0.5:
        return None
    sh_mid, hip_mid = (ls + rs) / 2, (lh + rh) / 2
    sw = float(np.linalg.norm(ls - rs))
    torso = hip_mid - sh_mid
    th = float(np.linalg.norm(torso))
    if sw < 0.08 * min(h, w) or th < 0.1 * min(h, w):
        return None
    axis = torso / th
    normal = np.array([-axis[1], axis[0]], np.float32)
    front = P[11][0] > P[12][0]  # épaule gauche à droite de l'image = de face
    profile = sw < 0.45 * th
    return dict(sh=sh_mid, hip=hip_mid, sw=sw, th=th, axis=axis, normal=normal, front=front, profile=profile)


def arms_mask(P, vis, sw, h, w):
    """Masque doux des bras (épaule -> coude -> poignet -> main)."""
    m = np.zeros((h, w), np.float32)
    for a, b in ((11, 13), (13, 15), (15, 19), (12, 14), (14, 16), (16, 20)):
        if min(vis[a], vis[b]) > 0.2:
            pa, pb = P[a], P[b]
            if a in (11, 12):  # ne pas couvrir le buste près de l'aisselle
                pa = pa + (pb - pa) * 0.3
            cv2.line(m, tuple(int(v) for v in pa), tuple(int(v) for v in pb), 1.0, max(2, int(0.2 * sw)))
    return np.clip(cv2.GaussianBlur(m, (0, 0), 0.04 * sw) * 1.5, 0, 1)


def torso_edges(person, G, ts):
    """Pour chaque t (0 = épaules, 1 = hanches), bords gauche/droit du buste sur la silhouette."""
    h, w = person.shape
    res = []
    max_half = 0.85 * G["sw"] if not G["profile"] else 1.2 * G["th"] * 0.5
    for t in ts:
        c = G["sh"] + G["axis"] * G["th"] * t
        pair = []
        for sgn in (-1, 1):
            found = None
            for d in np.arange(0, max_half, 1.5):
                q = c + G["normal"] * d * sgn
                x, y = int(q[0]), int(q[1])
                if not (0 <= x < w and 0 <= y < h):
                    break
                if person[y, x] < 0.5:
                    found = q
                    break
            pair.append(found)
        res.append((t, c, pair[0], pair[1]))
    return res


def warp_waist(warp, G, person, s, other, arms=None, skin=None):
    sw = G["sw"]
    s = min(s, 1.5)  # au-delà, la taille devient caricaturale
    # Taille / poignées d'amour : on resserre la silhouette (pic vers t≈0.72).
    ts = np.linspace(0.45, 1.02, 9)
    for t, c, el, er in torso_edges(person, G, ts):
        wgt = np.exp(-((t - 0.74) ** 2) / (2 * 0.13**2))
        for e in (el, er):
            if e is None:
                continue
            inward = c - e
            inward /= np.linalg.norm(inward) + 1e-6
            if blocked(other, e, -inward, [0.05 * sw, 0.12 * sw]):
                continue
            we = wgt
            if skin is not None:  # bord réel du corps (pas un premier plan flou)
                q = e + inward * 0.05 * sw
                x, y = int(q[0]), int(q[1])
                if not (0 <= x < skin.shape[1] and 0 <= y < skin.shape[0]) or skin[y, x] < 0.5:
                    continue
            if arms is not None:  # place libre entre le flanc et le bras : on ne resserre pas plus que ça
                gap = 0.3 * sw
                for dd in np.arange(0, 0.3 * sw, 2.0):
                    q = e - inward * dd
                    x, y = int(q[0]), int(q[1])
                    if not (0 <= x < arms.shape[1] and 0 <= y < arms.shape[0]) or arms[y, x] > 0.3:
                        gap = dd
                        break
                we = wgt * float(np.clip((gap - 0.02 * sw) / (0.15 * sw), 0, 1))
            sigma = 0.11 * sw
            warp.push(e + inward * 0.2 * sigma, inward * 0.045 * sw * we * s, sigma)


def warp_shoulders(warp, G, person, s, other):
    sw = G["sw"]
    s = min(s, 1.3)  # au-delà : effet épaulettes
    if G["profile"]:
        return
    # Épaules / deltoïdes : un peu plus larges et carrées -> forme en V.
    for t, c, el, er in torso_edges(person, G, [0.02, 0.12, 0.22]):
        wgt = {0.02: 0.8, 0.12: 1.0, 0.22: 0.7}[t]
        for e in (el, er):
            if e is None:
                continue
            out = e - c
            out /= np.linalg.norm(out) + 1e-6
            if blocked(other, e, out, [0.05 * sw, 0.12 * sw]):
                continue
            sigma = 0.13 * sw
            warp.push(e - out * 0.3 * sigma, out * 0.03 * sw * wgt * s, sigma)


def free_gap(arms, e, direction, maxd):
    """Distance libre depuis le bord du buste jusqu'au bras, dans une direction."""
    if arms is None:
        return maxd
    for dd in np.arange(0, maxd, 2.0):
        q = e + direction * dd
        x, y = int(q[0]), int(q[1])
        if not (0 <= x < arms.shape[1] and 0 <= y < arms.shape[0]) or arms[y, x] > 0.3:
            return dd
    return maxd


def warp_lats(warp, G, person, s, other, arms):
    """Dorsaux plus larges sous l'aisselle (forme en V), sans pousser dans le bras."""
    sw = G["sw"]
    if G["profile"]:
        return
    s = min(s, 1.6)
    for t, c, el, er in torso_edges(person, G, [0.28, 0.36, 0.44]):
        wgt = {0.28: 0.7, 0.36: 1.0, 0.44: 0.7}[t]
        for e in (el, er):
            if e is None:
                continue
            out = e - c
            out /= np.linalg.norm(out) + 1e-6
            if blocked(other, e, out, [0.05 * sw, 0.12 * sw]):
                continue
            gap = free_gap(arms, e, out, 0.3 * sw)
            mag = min(0.03 * sw * wgt * s, 0.3 * gap)
            if mag > 0.5:
                warp.push(e - out * 0.3 * 0.09 * sw, out * mag, 0.09 * sw)


def shade_obliques(img, G, person, skin, s):
    """Obliques visibles : ombre le long du bord externe des abdos + lignes en V du bas-ventre."""
    if G["profile"] or not G["front"]:
        return img
    h, w = img.shape[:2]
    sw = G["sw"]
    ts = np.linspace(0.40, 1.0, 13)
    sides = {0: [], 1: []}
    for t, c, el, er in torso_edges(person, G, ts):
        for k, e in enumerate((el, er)):
            if e is not None:
                sides[k].append((t, c, e))
    m = np.zeros((h, w), np.float32)
    for pts in sides.values():
        if len(pts) < 5:
            continue
        semi = [c + (e - c) * (0.60 if t < 0.85 else 0.60 - (t - 0.85) * 0.8) for t, c, e in pts if t <= 0.96]
        cv2.polylines(m, [np.round(semi).astype(np.int32)], False, 1.0, max(2, int(0.035 * sw)), cv2.LINE_AA)
        t, c, e = pts[-1]  # ligne en V : de la hanche vers le bas-ventre
        start = c + (e - c) * 0.52
        end = G["sh"] + G["axis"] * G["th"] * 1.08 + (e - c) * 0.25
        cv2.line(m, tuple(int(v) for v in start), tuple(int(v) for v in end), 0.7, max(2, int(0.03 * sw)), cv2.LINE_AA)
    m = cv2.GaussianBlur(m, (0, 0), 0.03 * sw)
    poly = torso_polygon(person, G, h, w)
    if poly is not None:
        m *= cv2.GaussianBlur(poly.astype(np.float32), (0, 0), 0.03 * sw)
    m /= max(m.max(), 1e-6)
    skin_s = cv2.GaussianBlur(skin, (0, 0), 0.01 * sw)
    alpha = 0.13 * min(s, 1.6) * m * skin_s
    L = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32) / 255.0
    return multiply_shadow(img, np.clip(alpha / np.maximum(1 - L, 0.2), 0, 0.85))


def filtre_attrayant(img, skin):
    """Filtre « golden hour » : peau hâlée, lumière chaude, contraste doux, couleurs vives, vignettage."""
    h, w = img.shape[:2]
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, A, B = lab[..., 0] / 255.0, lab[..., 1] - 128, lab[..., 2] - 128
    L = L + 0.10 * (L - 0.5) * (1 - np.abs(2 * L - 1))  # courbe en S douce
    L = 0.02 + 0.97 * L  # noirs légèrement relevés (rendu mat)
    sk = cv2.GaussianBlur(skin, (0, 0), 3)
    A = A + 1.0 + 0.8 * sk
    B = B + 3.0 + 2.0 * sk  # chaleur + léger hâle sur la peau
    L = L * (1 - 0.035 * sk)  # peau un peu plus dorée
    chroma = np.sqrt(A * A + B * B)
    vib = 1 + 0.18 * np.clip(1 - chroma / 40, 0, 1)  # vibrance : surtout les couleurs ternes
    A, B = A * vib, B * vib
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    L = L * (1 - 0.18 * smoothstep(0.45, 1.0, r))  # vignettage
    lab = np.stack([np.clip(L, 0, 1) * 255, np.clip(A + 128, 0, 255), np.clip(B + 128, 0, 255)], -1)
    out = cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)
    blur = cv2.GaussianBlur(out, (0, 0), 1.2)
    return cv2.addWeighted(out, 1.25, blur, -0.25, 0)  # netteté légère


def torso_polygon(person, G, h, w):
    ts = np.linspace(-0.05, 1.05, 23)
    left, right = [], []
    for t, c, el, er in torso_edges(person, G, ts):
        if el is not None and er is not None:
            left.append(el)
            right.append(er)
    if len(left) < 5:
        return None
    poly = np.array(left + right[::-1], np.int32)
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [poly], 1)
    return m


def shade_body(img, G, person, skin, s):
    h, w = img.shape[:2]
    sw, th = G["sw"], G["th"]
    poly = torso_polygon(person, G, h, w)
    if poly is None:
        return img
    poly = (poly & (person > 0.5)).astype(np.uint8)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    rel = np.stack([xx - G["sh"][0], yy - G["sh"][1]], -1)
    t_map = (rel @ G["axis"]) / th
    n_map = (rel @ G["normal"]) / sw

    skin_s = cv2.GaussianBlur(skin, (0, 0), 0.01 * sw)
    torso_s = cv2.GaussianBlur(poly.astype(np.float32), (0, 0), 0.03 * sw) * skin_s

    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0]

    # Définition musculaire : on amplifie les ombres/lumières moyennes déjà présentes (abdos, pecs, dos).
    fine = cv2.GaussianBlur(L, (0, 0), max(1.5, 0.009 * sw))  # au-dessus du grain de peau : relief seulement
    broad = cv2.GaussianBlur(L, (0, 0), 0.05 * sw)
    detail = fine - broad
    if G["front"]:
        abs_zone = np.exp(-(((t_map - 0.70) / 0.30) ** 2) - (n_map / 0.42) ** 2)
    else:  # de dos : tout le dos (dorsaux, colonne)
        abs_zone = np.exp(-(((t_map - 0.45) / 0.50) ** 2) - (n_map / 0.55) ** 2)
    k = (0.45 + 1.1 * abs_zone) * min(s, 1.25) * torso_s  # au-delà : effet HDR « sale »
    L = L + k * detail

    # Contouring des flancs : ombre douce le long des côtés du buste -> taille plus fine, V marqué.
    dist = cv2.distanceTransform(poly, cv2.DIST_L2, 5)
    flank = np.exp(-dist / (0.05 * sw)) * poly * smoothstep(0.25, 0.45, t_map) * (1 - smoothstep(1.0, 1.15, t_map))
    flank = cv2.GaussianBlur(flank.astype(np.float32), (0, 0), 0.02 * sw) * skin_s
    L = L * (1 - min(0.12 * s, 0.22) * flank)

    lab[..., 0] = np.clip(L, 0, 255)
    return cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)


# ----------------------------------------------------------------------------- pipeline
def retouch(img, visage=1.0, joues=1.0, epaules=1.0, taille=1.0, abdos=1.0, debug=False, log=print, cible="auto",
            ref=None, carre=False, filtre=False):
    h, w = img.shape[:2]
    det = detect(img, cible)
    other = det["other"]
    if det["count"] > 1:
        log(f"{det['count']} personnes détectées : seule la personne ciblée ({cible}) est retouchée.")
    F, P, vis, person = det["face"], det["pose"], det["vis"], det["person"]
    G = body_geometry(P, vis, h, w) if P is not None else None
    log(f"Visage détecté : {'oui' if F is not None else 'non'} | Buste détecté : {'oui' if G else 'non'}"
        + (f" ({'de face' if G['front'] else 'de dos'}{', profil' if G['profile'] else ''})" if G else ""))

    turned = False
    # 1) Déformations (une seule passe de rééchantillonnage pour garder la netteté).
    warp = Warp(h, w)
    if F is not None and visage > 0:
        turned = ref is not None and not (0.5 < yaw_ratio(F) / yaw_ratio(ref["F"]) < 2.0)
        if carre:  # demande explicite : visage fin, mâchoire carrée
            turned = not (0.5 < yaw_ratio(F) < 2.0)
            log("Visage fin, mâchoire carrée" + (" (de trois-quarts)" if turned else ""))
            warp_face(warp, F, visage, other, JAW_W_CARRE)
        elif turned:  # tête de trois-quarts : la comparaison des largeurs n'est pas fiable
            log("Visage de trois-quarts : affinage du contour et de la mâchoire (comparaison impossible)")
            warp_face(warp, F, visage, other)
        elif ref is not None:  # seule règle : ressembler au visage de référence
            slim = warp_face_to_profile(warp, F, ref, visage, other)
            log("Alignement sur le visage de référence (pommettes -> menton) : "
                + " ".join(f"{v * 100:.0f}%" for v in slim))
        else:
            warp_face(warp, F, visage, other)
    if G is not None:
        if taille > 0:
            warp_waist(warp, G, person, taille, other, arms_mask(P, vis, G["sw"], h, w), det["skin"])
        if epaules > 0:
            warp_shoulders(warp, G, person, epaules, other)
            warp_lats(warp, G, person, epaules, other, arms_mask(P, vis, G["sw"], h, w))
    # Les lignes droites du décor restent droites.
    straight = straight_lines_mask(img, np.maximum(person, det["skin"]))
    warp.d *= (1 - straight)[..., None]
    # Les autres personnes ne bougent jamais.
    protect = cv2.GaussianBlur(cv2.dilate(other, np.ones((9, 9), np.uint8)), (0, 0), 0.004 * max(h, w) + 1)
    warp.d *= (1 - protect)[..., None]
    out = warp.apply(img)

    # Les points et masques suivent la déformation pour le modelage.
    def move_pts(pts):
        if pts is None:
            return None
        res = pts.copy()
        for _ in range(3):  # inversion approchée du champ
            xi = np.clip(res[:, 0].round().astype(int), 0, w - 1)
            yi = np.clip(res[:, 1].round().astype(int), 0, h - 1)
            res = pts + warp.d[yi, xi]
        return res

    F2 = move_pts(F)
    person2 = warp.apply_mask(person)
    skin2 = warp.apply_mask(det["skin"])
    face_skin2 = warp.apply_mask(det["face_skin"])

    # 2) Modelage ombre / lumière.
    if F2 is not None and joues > 0:
        if turned:  # creux seulement sur la joue visible (côté proche)
            near = (1,) if yaw_ratio(F2) < 1 else (0,)
            out = shade_face(out, F2, face_skin2, skin2, joues, sides=near)
        elif carre:
            out = shade_face(out, F2, face_skin2, skin2, joues)
        elif ref is not None:
            out = transfer_cheek_shading(out, F2, face_skin2, skin2, ref, joues)
        else:
            out = shade_face(out, F2, face_skin2, skin2, joues)
    if G is not None and abdos > 0:
        P2 = move_pts(P)
        G2 = body_geometry(P2, vis, h, w) or G
        out = shade_body(out, G2, person2, skin2, abdos)
        out = shade_obliques(out, G2, person2, skin2, abdos)

    p3 = protect[..., None]
    out = (out.astype(np.float32) * (1 - p3) + img.astype(np.float32) * p3).round().astype(np.uint8)
    if filtre:
        out = filtre_attrayant(out, np.maximum(skin2, face_skin2))

    if debug:
        dbg = out.copy()
        if F2 is not None:
            for p in F2[JAW_L + JAW_R]:
                cv2.circle(dbg, tuple(int(v) for v in p), 3, (0, 255, 255), -1)
        if G is not None:
            for t, c, el, er in torso_edges(person2, G, np.linspace(0, 1, 11)):
                for e in (el, er):
                    if e is not None:
                        cv2.circle(dbg, tuple(int(v) for v in e), 4, (0, 0, 255), -1)
        return out, dbg
    return out, None


def side_by_side(a, b, max_h=1400):
    scale = min(1.0, max_h / a.shape[0])
    if scale < 1:
        a = cv2.resize(a, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
        b = cv2.resize(b, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    gap = np.full((a.shape[0], 12, 3), 255, np.uint8)
    img = np.hstack([a, gap, b])
    for txt, x in (("AVANT", 20), ("APRES", a.shape[1] + 32)):
        cv2.putText(img, txt, (x, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.4, (0, 0, 0), 6, cv2.LINE_AA)
        cv2.putText(img, txt, (x, 50), cv2.FONT_HERSHEY_SIMPLEX, 1.4, (255, 255, 255), 2, cv2.LINE_AA)
    return img


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("image")
    ap.add_argument("-o", "--output", help="fichier de sortie (défaut : <nom>_retouche.jpg)")
    ap.add_argument("--force", type=float, default=1.0, help="multiplicateur global (défaut 1.0)")
    for k, hlp in (("visage", "affinage du visage"), ("joues", "joues creusées + mâchoire"),
                   ("epaules", "épaules plus larges / dos carré"), ("taille", "taille affinée, graisse estompée"),
                   ("abdos", "définition des abdos / du dos")):
        ap.add_argument("--" + k, type=float, default=None, help=hlp + " (défaut 1.0)")
    ap.add_argument("--personne", choices=["auto", "gauche", "droite"], default="auto",
                    help="qui retoucher s'il y a plusieurs personnes (défaut : la plus grande)")
    ap.add_argument("--reference", help="photo (ou .json) dont il faut reprendre la forme du visage ; "
                    "elle est mémorisée et réutilisée automatiquement ensuite")
    ap.add_argument("--ref-personne", choices=["auto", "gauche", "droite"], default="gauche")
    ap.add_argument("--sans-reference", action="store_true", help="ignorer le profil mémorisé")
    ap.add_argument("--filtre", action="store_true", help="filtre « golden hour » (peau hâlée, lumière chaude)")
    ap.add_argument("--carre", action="store_true", help="visage fin et mâchoire carrée (prioritaire sur la référence)")
    ap.add_argument("--debug", action="store_true", help="enregistre aussi une image avec les points détectés")
    a = ap.parse_args()

    global REF_CIBLE
    REF_CIBLE = a.ref_personne
    ref = None if a.sans_reference else load_profile(a.reference)
    if ref is not None:
        print("Profil de visage de référence utilisé.")
    for k in ("visage", "epaules", "taille", "abdos"):
        setattr(a, k, 1.0 if getattr(a, k) is None else getattr(a, k))
    if a.joues is None:
        a.joues = 1.0
    img = load_image(a.image)
    out, dbg = retouch(img, a.visage * a.force, a.joues * a.force, a.epaules * a.force,
                       a.taille * a.force, a.abdos * a.force, a.debug, cible=a.personne, ref=ref, carre=a.carre, filtre=a.filtre)
    base = os.path.splitext(a.output or a.image)[0]
    if base.endswith("_retouche"):
        base = base[: -len("_retouche")]
    dst = a.output or base + "_retouche.jpg"
    cv2.imwrite(dst, out, [cv2.IMWRITE_JPEG_QUALITY, 95])  # sans métadonnées EXIF
    cv2.imwrite(base + "_avant_apres.jpg", side_by_side(img, out), [cv2.IMWRITE_JPEG_QUALITY, 90])
    if dbg is not None:
        cv2.imwrite(base + "_debug.jpg", dbg, [cv2.IMWRITE_JPEG_QUALITY, 90])
    print(dst)


if __name__ == "__main__":
    main()
