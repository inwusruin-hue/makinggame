extends SceneTree
func _init() -> void:
	var m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m._ready()
	for w in [1, 2, 3, 5, 8, 10, 15, 20, 30]:
		var e := Enemy.new()
		e.setup("slime", w)
		var o := Enemy.new()
		o.setup("ogre", w)
		print("w", w, " slime dmg ", e.atk_dmg, " hp ", e.max_hp, " ogre dmg ", o.atk_dmg, " castle ", m.castle_max(w), " barrier cap ", m.barrier_cap())
	quit()
