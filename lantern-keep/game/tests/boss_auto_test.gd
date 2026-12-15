extends SceneTree
# Run with an isolated user:// directory, alongside the unmodified court_wave.gd.
var failures := 0
var checks := 0

func _initialize() -> void:
	run.call_deferred()

func check(ok: bool, name: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		printerr("FAIL ", name)

func run() -> void:
	seed(1215)
	var m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m.start_job("wizard")
	m.set_process(false)
	m.wave = 10
	m.level = 10
	m.timer = 90.0
	m.spawn_boss()
	var boss = m.boss_ref
	boss.set_process(false)
	boss.position = m.lantern_pos + Vector2(0, -250)
	m.player_pos = boss.position + Vector2.RIGHT * 80.0
	var start: Vector2 = m.player_pos
	m.auto_on = false
	m._process(0.05)
	check(m.player_pos == start, "manual mode does not move")
	m.auto_on = true
	m.stick_v = Vector2.DOWN
	m._process(0.05)
	check(m.player_pos.y > start.y and m.player_pos.x == start.x, "stick overrides retreat")
	m.stick_v = Vector2.ZERO
	m.player_pos = start
	m.atk_cd = 0.0
	m._process(0.05)
	check(m.player_pos.x > start.x and m.atk_cd > 0.0, "fire while leaving melee")
	m.player_pos = boss.position + Vector2.RIGHT * m.WIZARD_ORBIT
	var dir: Vector2 = m.auto_boss_move()
	check(absf(dir.y) > 0.9 and absf(dir.x) < 0.01, "move across targeted strikes")
	# Test actual displacement over the warning interval at 3x fixed 60 Hz.
	for radius in [300.0, 460.0]:
		m.boss_bolts.clear()
		m.player_pos = boss.position + Vector2.RIGHT * m.WIZARD_ORBIT
		m.boss_strike(boss.position, radius, 1.4 if radius < 400 else 2.2, 1)
		for i in (28 if radius < 400 else 44):
			m.player_pos += m.auto_boss_move() * 276.0 * 0.05
		check(m.player_pos.distance_to(boss.position) > radius, "escape circle " + str(radius))
		m.boss_bolts.clear()
		for i in 30:
			m.player_pos += m.auto_boss_move() * 276.0 * 0.05
		var distance: float = m.player_pos.distance_to(boss.position)
		check(distance > boss.reach and distance < m.FROST_RANGE, "return to Frost range")
	# A distant attacker closer to the keep must not suppress fire at the nearby boss.
	m.spawn_enemy()
	var remote = m.enemies.back()
	remote.set_process(false)
	remote.position = m.lantern_pos + Vector2(0, 230)
	m.player_pos = boss.position + Vector2.RIGHT * m.WIZARD_ORBIT
	check(m.nearest_enemy(true) == remote and m.player_pos.distance_to(remote.position) > m.AUTO_RANGED_REACH, "fixture")
	m.atk_cd = 0.0
	m._process(0.05)
	check(m.atk_cd > 0.0, "nearby target still attacked")
	m.job = "knight"
	m.player_pos = boss.position + Vector2.RIGHT * m.KNIGHT_ORBIT
	m.atk_cd = 0.0
	remote.position = m.lantern_pos + Vector2(0, 550)
	var hp: int = boss.hp
	m._process(0.05)
	check(boss.hp < hp and m.player_pos.distance_to(boss.position) > boss.reach, "knight moves within real slash reach")
	m.boss_strike(boss.position, 300, 1.4, 1)
	m.retry_wave(1)
	check(m.boss_bolts.is_empty() and not m.boss_alive(), "no hazards carried into retry")
	await create_timer(1.5).timeout
	m.queue_free()
	await process_frame
	print("Boss AUTO: ", checks, " checks; failures: ", failures)
	quit(failures)
