extends SceneTree
func _init():
	var m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m._ready()
	m.start_job("knight")
	for w in [1, 5, 10, 20, 30, 50, 100, 500]:
		m.wave = w
		m.keep_stage = 0 if w < 10 else (5 if w < 40 else 9)
		m.lantern_max = m.castle_max(w)
		var e = load("res://scripts/enemy.gd").new()
		e.setup("slime", w)
		var og = load("res://scripts/enemy.gd").new()
		og.setup("ogre", w)
		print("w", w, " castle ", m.castle_max(w), " barrier ", m.barrier_cap(), " slime hp ", e.max_hp, " dmg ", e.atk_dmg, " ogre hp ", og.max_hp, " dmg ", og.atk_dmg, " player(lv=w) ", 100 + 30 * w)
	quit()
