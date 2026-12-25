import sherpa_onnx, numpy as np, unicodedata, re
from pathlib import Path
B=Path("/home/claude/voz/sv")
def super3(hilos=1):
    d=B/"sherpa-onnx-supertonic-3-tts-int8-2026-05-11"
    m=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=str(d/"duration_predictor.int8.onnx"),text_encoder=str(d/"text_encoder.int8.onnx"),vector_estimator=str(d/"vector_estimator.int8.onnx"),vocoder=str(d/"vocoder.int8.onnx"),tts_json=str(d/"tts.json"),unicode_indexer=str(d/"unicode_indexer.bin"),voice_style=str(d/"voice.bin"))
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=m,num_threads=hilos)))
def piper(n,hilos=1):
    from piper import PiperVoice
    return PiperVoice.load(str(B/n/f"sv_SE-{n}-medium.onnx"))
def habla(t,texto,sid=0,vel=1.0,pasos=8):
    if type(t).__name__=="PiperVoice":
        from piper import SynthesisConfig
        c=list(t.synthesize(texto,SynthesisConfig(length_scale=1/vel,noise_scale=.5,noise_w_scale=.6))); return np.concatenate([x.audio_float_array for x in c]).astype("float32"),c[0].sample_rate
    g=sherpa_onnx.GenerationConfig(); g.sid=sid; g.speed=vel; g.num_steps=pasos; g.extra={"lang":"sv"}
    a=t.generate(texto,g); return np.array(a.samples,dtype="float32"),a.sample_rate
def oidor(hilos=1):
    d=B/"sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8"
    return sherpa_onnx.OfflineRecognizer.from_transducer(encoder=str(d/"encoder.int8.onnx"),decoder=str(d/"decoder.int8.onnx"),joiner=str(d/"joiner.int8.onnx"),tokens=str(d/"tokens.txt"),num_threads=hilos,model_type="nemo_transducer")
def oye(A,y,sr):
    import soxr; y=soxr.resample(y,sr,16000); sr=16000
    s=A.create_stream(); s.accept_waveform(sr,np.concatenate([np.zeros(sr//3),y,np.zeros(sr//2)]).astype("float32")); A.decode_stream(s); return s.result.text.strip()
def plano(s): return re.sub(r"[^a-zåäöé0-9 ]","",unicodedata.normalize("NFC",s.lower()).replace("à","a")).strip()
def dist(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
def nota(a,b):
    a,b=plano(a).replace(" ",""),plano(b).replace(" ",""); return 1-dist(a,b)/max(len(a),len(b),1)
def whisper(cual="small",hilos=1):
    d=B/f"sherpa-onnx-whisper-{cual}"
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=str(d/f"{cual}-encoder.int8.onnx"),decoder=str(d/f"{cual}-decoder.int8.onnx"),tokens=str(d/f"{cual}-tokens.txt"),language="sv",task="transcribe",num_threads=hilos)
from num2words import num2words
def dedup(o):
    # Whisper a veces repite la misma frase corta: se queda con la primera.
    p=[x.strip() for x in re.split(r"(?<=[.!?])\s+",o) if x.strip()]
    if len(p)>1 and all(plano(x)==plano(p[0]) or plano(p[0]).startswith(plano(x)) for x in p[1:]): return p[0]
    q=re.split(r"[,;]\s*",o)
    if len(q)>1 and all(plano(x)==plano(q[0]) or plano(q[0]).startswith(plano(x)) for x in q[1:]): return q[0]
    return o
def cifras(o):
    o=re.sub(r"(\d) (\d{3})",r"\1\2",o); o=re.sub(r"(\d+),(\d+)",lambda m: num2words(int(m[1]),lang="sv")+" komma "+num2words(int(m[2]),lang="sv"),o)
    o=re.sub(r"(\d+):e",lambda m: num2words(int(m[1]),lang="sv",to="ordinal"),o)
    o=re.sub(r"\d+",lambda m: num2words(int(m[0]),lang="sv"),o); o=o.replace("%"," procent").replace("°"," grader")
    for x,y in (("mm","millimeter"),("cm","centimeter"),("km","kilometer"),("kg","kilo"),("kr","kronor")): o=re.sub(rf"\b{x}\b",y,o)
    return o
def nota2(x,o):
    o=cifras(dedup(o)); q=lambda t: re.sub(r"\bett(hundra|tusen)",r"\1",re.sub(r"\bett hundra\b","hundra",t.lower())); return max(nota(x,o),nota(cifras(x),o),nota(q(x),q(o)))
