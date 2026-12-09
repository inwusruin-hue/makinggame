extends SceneTree
func _init():
	for j in ["monk","knight","ranger","cleric","wizard"]:
		var w: AudioStreamWAV = Fx.synth("roar_" + j)
		var d := w.data
		var mx := 0
		var n := d.size() / 2
		for i in range(0, n, 7):
			mx = maxi(mx, absi(d.decode_s16(i * 2)))
		print(j, " samples ", n, " peak ", mx)
	quit()
