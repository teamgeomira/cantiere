import numpy as np
SR = 24000


def trozos(x, umbral=0.012, hueco=0.22):
    """Segmentos con voz separados por silencios de al menos `hueco` segundos."""
    paso = SR // 100
    e = np.array([np.sqrt(np.mean(x[i:i + paso] ** 2)) for i in range(0, len(x), paso)])
    voz, seg, ini, fin = e > umbral, [], None, None
    for i, v in enumerate(voz):
        if v:
            if ini is None: ini = i
            fin = i
        elif ini is not None and i - fin > hueco * 100:
            seg.append((ini, fin)); ini = None
    if ini is not None: seg.append((ini, fin))
    return [(a * paso, (b + 1) * paso) for a, b in seg]


def recorta(x, a, b, antes=0.05, despues=0.14):
    y = x[max(0, a - int(antes * SR)):min(len(x), b + int(despues * SR))].copy()
    n = int(0.012 * SR); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
    return y


def normaliza(y):
    activo = y[np.abs(y) > 0.01]
    y = y * (0.11 / max(1e-6, np.sqrt(np.mean(activo ** 2))))
    return np.clip(y, -0.97, 0.97)


