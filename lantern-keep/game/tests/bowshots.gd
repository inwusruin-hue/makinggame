extends SceneTree
var m
var f := 0
var seq := [["bowman","cast0"],["bowman","cast1"],["bowman","cast2"],["bowman","cast3"],["bowman","adv0"],["bowman","adv1"],["bowman","ult"]]
var i := 0
var phase := 0
func _process(_d: float) -> bool:
	f += 1
	if f == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
	if f > 2 and f % 5 == 0:
		if i >= seq.size(): quit(); return false
		var job: String = seq[i][0]
		var what: String = seq[i][1]
		if phase == 0:
			m.start_job(job)
			m.level = 100
			m.rank = 1
			m.start_night()
			for n in 7:
				m.spawn_enemy()
				m.enemies[n].position = m.player_pos + Vector2.from_angle(n * 0.9) * (130 + n * 30)
				m.enemies[n].max_hp = 100000000
				m.enemies[n].hp = 100000000
			m.player_hp = m.player_max
			for c in m.cds.size(): m.cds[c] = 0.0
			m.level = 200
			if what == "ult": m.use_ult()
			elif what.begins_with("cast"): m.cast(job, int(what.substr(4)))
			else: m.use_adv(int(what.substr(3)))
			phase = 1
		elif phase == 1:
			for v in m.vfx: v.t = v.life * 0.45
			for q in 6: m.update_bolts(0.05); m.update_ult_q(0.12)
			phase = 2
		elif phase == 2:
			root.get_texture().get_image().get_region(Rect2i(340, 160, 600, 400)).save_png("/tmp/bow_%02d.png" % i)
			phase = 0
			i += 1
	return false
