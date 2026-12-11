extends SceneTree
var m
var frame := 0
var es := []
func _process(_d: float) -> bool:
	frame += 1
	if frame == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("cleric")
		m.level = 20
		m.player_pos = Vector2(1000, 700)
		m.facing = Vector2.RIGHT
		for i in 5:
			m.spawn_enemy(0.0)
			var e = m.enemies[i]
			e.position = Vector2(1100 + i * 50, 700)
			e.speed = 0.0
			e.max_hp = 100000
			e.hp = 100000
			es.append(e)
		m.shoot("note")
	if frame > 2 and frame < 40:
		for i in es.size(): es[i].position = Vector2(1100 + i * 50, 700); es[i].knock = Vector2.ZERO
	if frame == 10: print("DBG bolts ", m.bolts.size(), " en ", m.enemies.size(), " pos ", m.bolts[0].pos if m.bolts.size() > 0 else "-", " ", es[0].position)
	if frame == 40:
		var out := []
		for e in es: out.append(100000 - e.hp)
		print("NOTE DMG ", out)
		quit()
	return false
