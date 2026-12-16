extends Node
# Four distinct envelopes: rising rush, hard transient, falling sub and delayed shards.
const RATE := 22050
const LENGTH := {"blade":0.26,"bow":0.26,"warn":0.62,"cast":0.42, "strike":0.15, "boom":0.76, "debris":0.47, "bell":0.45, "reward":0.93}
var voices := []
var clips := {}
var cursor := 0
var muted := false

func _ready() -> void:
	for key in LENGTH: clips[key] = bake(key)
	for i in 14:
		var p := AudioStreamPlayer.new()
		add_child(p)
		voices.append(p)

func play(key: String) -> void:
	if muted or DisplayServer.get_name()=="headless": return
	var p: AudioStreamPlayer = voices[cursor]
	cursor = (cursor+1)%voices.size()
	p.stream = clips[key]
	p.play()

func toggle() -> void:
	muted = not muted
	if muted:
		for voice in voices: voice.stop()
	else: play("bell")

func bake(key: String) -> AudioStreamWAV:
	var r := RandomNumberGenerator.new()
	r.seed = 811
	var duration: float = LENGTH[key]
	var n := int(duration*RATE)
	var bytes := PackedByteArray()
	bytes.resize(n*2)
	var low := 0.0
	var high := 0.0
	var phase := 0.0
	var notes := [523.25,659.25,783.99,1046.5]
	for i in n:
		var t := float(i)/RATE
		var x := t/duration
		var noise := r.randf_range(-1,1)
		low = lerpf(low,noise,0.12)
		high = lerpf(high,noise,0.65)
		var amp := 0.0
		match key:
			"blade":
				amp = (0.34*high+0.45*low)*sin(PI*x)*exp(-x*2.1)+0.1*sin(TAU*2183*t)*exp(-t*22)
			"bow":
				amp = (0.2*sin(TAU*(590-620*t)*t)+0.17*high)*exp(-t*24)
			"warn":
				amp = (0.23*sin(TAU*107*t)+0.10*sin(TAU*161*t))*sin(PI*x)*sin(PI*x*2)
			"cast":
				phase += TAU*(92+540*x*x)/RATE
				amp = (0.25*low+0.08*high+0.088*sin(phase))*sin(PI*x)
			"strike":
				amp = (0.36*high+0.22*sin(TAU*(395.0-840*t)*t))*exp(-t*29)
			"boom":
				phase += TAU*(45+110*exp(-t*22))/RATE
				amp = (0.48*sin(phase)+0.32*low+0.12*sin(phase*2.02))*exp(-t*5.6)
			"debris":
				for j in 5:
					var p := t-0.043*j
					if p>=0: amp += (0.08*(noise-low)+0.042*sin(TAU*(901+317*j)*p))*exp(-36*p)
			"reward","bell":
				for j in (4 if key=="reward" else 2):
					var p := t-j*0.095
					if p>=0: amp += (sin(TAU*notes[j]*p)+0.32*sin(TAU*notes[j]*2.01*p))*exp(-p*6.5)*0.15
		var fade := minf(1.0,minf(t/0.003,(duration-t)/0.03))
		bytes.encode_s16(2*i,clampi(int(amp*fade*30000),-32767,32767))
	var clip := AudioStreamWAV.new()
	clip.format = AudioStreamWAV.FORMAT_16_BITS
	clip.mix_rate = RATE
	clip.stereo = false
	clip.data = bytes
	return clip
