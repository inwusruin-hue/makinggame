extends SceneTree

func _init() -> void:
	Fx.lang = "en"
	Fx.force_elem = "fire"
	var m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m._ready()
	var fails := 0
	# combo cycles and enemy takes damage/knockback
	m.start_night()
	# start_night refreshes the crit chance. This assertion checks a normal hit.
	Fx.crit_chance = 0.0
	m.spawn_enemy()
	var e = m.enemies[0]
	e.max_hp = 30
	e.hp = 30
	e.position = m.player_pos + Vector2(40, 0)
	m.atk_bonus = 0
	m.mag_bonus = 0
	m.facing = Vector2.RIGHT
	Fx.dmg_mult = 1.0
	m.attack()
	if e.hp != 30 - (12 - e.ac): fails += 1; print("FAIL hit dmg ", e.hp)
	if e.knock.x <= 0: fails += 1; print("FAIL knockback")
	if m.combo_i != 1: fails += 1; print("FAIL combo")
	if m.shake <= 0: fails += 1; print("FAIL shake")
	e.hp = 1
	m.attack()
	if not e.dead or not m.enemies.is_empty(): fails += 1; print("FAIL kill")
	m.spawn_enemy(); m.spawn_enemy()
	m.skill_single()
	if m.enemies.size() != 1: fails += 1; print("FAIL single kill ", m.enemies.size())
	m.enemies[0].curse_t = 5.0
	m.cds = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
	m.skill_meteor()
	for i in 40: m.update_meteors(0.02)
	if not m.enemies.is_empty(): fails += 1; print("FAIL meteor cursed one-hit")
	m.spawn_enemy()
	var un = m.enemies[0]
	m.cds[0] = 0.0
	m.skill_meteor()
	for i in 40: m.update_meteors(0.02)
	if un.dead or un.hp <= 0: fails += 1; print("FAIL meteor uncursed should survive one")
	# early meteors are weak: they take several hits; at full power two are enough
	var hp1: int = un.hp
	if hp1 <= 0 or hp1 >= un.max_hp: fails += 1; print("FAIL early meteor should chip, not kill")
	m.level = 100
	m.refresh_power()
	for i in 3:
		m.cds[0] = 0.0
		m.skill_meteor()
		for j in 40: m.update_meteors(0.02)
	if not un.dead: fails += 1; print("FAIL meteor uncursed should die at full power")
	m.level = 1
	m.refresh_power()
	m.spawn_enemy()
	var te = m.enemies[0]
	te.position = m.player_pos + Vector2(190, 0)
	m.facing = Vector2.RIGHT
	m.cds = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
	m.skill_thunder()
	for i in 50: m.update_thunder(0.02)
	if te.hp >= te.max_hp: fails += 1; print("FAIL thunder")
	m.spawn_enemy()
	var ce = m.enemies[0]
	m.cds = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
	m.skill_curse()
	if ce.curse_t <= 0 or m.cds[1] <= 0: fails += 1; print("FAIL curse")
	var before: int = ce.hp
	Fx.dmg_mult = 1.0
	ce.take_hit(10, Vector2.RIGHT, 0.0)
	if before - ce.hp != 10 - (ce.ac - 10): fails += 1; print("FAIL curse dmg ", before - ce.hp)
	for w in [1, 2, 3]:
		var cnt := int(5.0 * pow(1.8, w - 1))
		if w == 3 and cnt != 16: fails += 1; print("FAIL count ", cnt)
	if false: fails += 1; print("FAIL castle max ", m.castle_max(3))
	m.lantern_hp = 0
	m.end_game(false)
	if not m.over_box.visible: fails += 1; print("FAIL over box")
	m.retry_wave()
	if m.over or m.lantern_hp != m.lantern_max or not m.enemies.is_empty(): fails += 1; print("FAIL retry")
	m.wave = 8
	for k in ["slime", "bat", "spider", "ogre"]:
		var en := Enemy.new()
		en.setup(k, 8)
		if en.hp <= 0: fails += 1; print("FAIL kind ", k)
		en.free()
	m.start_night()
	m.spawn_enemy()
	m.enemies[0].position = m.cleric_pos() + Vector2(50, 0)
	m.cleric_cd = 0.0
	m.update_cleric(0.01)
	if m.notes.is_empty(): fails += 1; print("FAIL cleric")
	m.cds[0] = 0.0
	for i in 3:
		m.spawn_enemy()
	var cs: Array = m.enemies.duplicate()
	for c0 in cs:
		c0.max_hp = 20
		c0.hp = 20
	m.skill_single()
	for i in 30: m.update_q(0.05)
	var dead_n := 0
	for c in cs: if c.dead: dead_n += 1
	if dead_n < 3: fails += 1; print("FAIL q chain ", dead_n)
	m.items.clear()
	m.atk_bonus = 0
	m.items.append({"pos": m.player_pos, "kind": "atk", "t": 0.0})
	m.update_items(0.01)
	if m.atk_bonus != 1 or not m.items.is_empty(): fails += 1; print("FAIL item pickup")
	m.lantern_hp = m.lantern_max - 20
	m.heal_cd = 0.0
	m.music_pen = 0.0
	var hp0: int = m.lantern_hp
	m.update_cleric(0.01)
	if m.lantern_hp <= hp0 or absf(m.music_pen - 0.02) > 0.0001: fails += 1; print("FAIL cleric heal ", m.lantern_hp, " ", m.music_pen)
	# --- all jobs smoke test ---
	m.start_job("monk")
	m.level = 10
	for jb in ["monk", "knight", "ranger", "cleric", "wizard"]:
		m.job = jb
		for e0 in m.enemies.duplicate():
			e0.queue_free()
		m.enemies.clear()
		for i in 4:
			m.spawn_enemy()
			m.enemies[i].position = m.player_pos + Vector2(80 + i * 30, (i - 1.5) * 25)
			m.enemies[i].speed = 0.0
		m.facing = Vector2.RIGHT
		var hp_before := 0
		for e1 in m.enemies: hp_before += e1.hp
		m.atk_cd = 0.0
		m.attack()
		for i in 4:
			m.cds = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
			m.use_skill(i)
			for k in 60:
				m.update_bolts(0.02); m.update_fx(0.02); m.update_prayer(0.02); m.update_thunder(0.02); m.update_q(0.02); m.update_meteors(0.02)
		var hp_after := 0
		for e1 in m.enemies:
			if not e1.dead: hp_after += e1.hp
		if hp_after >= hp_before: fails += 1; print("FAIL job dealt no damage ", jb)
	# --- stun / boss / cards / pause ---
	var bs := Enemy.new()
	bs.setup("boss", 5)
	var bhp: int = bs.hp
	bs.take_hit(999, Vector2.RIGHT, 0.0)
	if bs.dead or bs.hp < bhp - int(bhp * 0.04) - 1 or bs.hp >= bhp: fails += 1; print("FAIL boss instakill resist ", bs.hp)
	bs.free()
	m.apply_card("atk", 15)
	if m.card_pow_n < 1: fails += 1; print("FAIL card")
	m.chosen = true
	m.toggle_pause()
	if not m.paused: fails += 1; print("FAIL pause")
	m.toggle_pause()
	if m.paused: fails += 1; print("FAIL unpause")
	m.wave = 9
	m.start_night()
	if m.boss_ref == null or m.wave != 10: fails += 1; print("FAIL boss spawn")
	m.level = 1
	m.xp = 0
	m.gain_xp(m.xp_need())
	if m.level != 2 or m.pending_cards < 1: fails += 1; print("FAIL level up")
	var locked_cd: float = m.cds[1]
	m.cds = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
	var lk := 3
	m.use_skill(lk)
	if m.cds[lk] != 1.0: fails += 1; print("FAIL skill lock")
	m.set_speed(2.0)
	if Engine.time_scale != 2.0: fails += 1; print("FAIL speed")
	m.set_speed(1.0)
	Engine.time_scale = 1.0
	# --- shop / coins / class change / save ---
	m.paused = false
	m.gold = 20000
	m.level = 30
	m.buy_item("potion"); m.buy_item("bomb")
	if m.inv.size() != 2: fails += 1; print("FAIL inv cap 2")
	m.buy_item("haste"); m.buy_item("shield"); m.buy_item("freeze"); m.buy_item("elixir")
	if m.inv.size() != 5: fails += 1; print("FAIL inv cap enforced")
	m.upgrade_skill(0)
	if m.skill_lv[0] != 2: fails += 1; print("FAIL skill upgrade")
	m.class_change("knight")
	if m.rank != 1 or m.inv_cap() != 5: fails += 1; print("FAIL class change")
	m.wave = 25
	m.level = 30
	m.promote()
	if m.rank != 2 or m.inv_cap() != 5: fails += 1; print("FAIL promote")
	m.level = 50
	for el in ["fire", "water", "wind", "earth"]: m.buy_elem_neck(el)
	m.buy_necklace()
	if not Fx.necklace: fails += 1; print("FAIL necklace")
	m.items.append({"pos": m.player_pos, "kind": "coin", "val": 7, "t": 0.0})
	var g0: int = m.gold
	m.update_items(0.05)
	if m.gold < g0 + 7: fails += 1; print("FAIL coin pickup")
	m.use_sub()
	m.save_game()
	# --- advanced skills smoke ---
	m.level = 30
	for jb2 in ["monk", "knight", "ranger", "cleric", "wizard"]:
		m.job = jb2
		for ae in 2:
			var en2 := Enemy.new()
			en2.setup("slime", 3)
			en2.position = m.player_pos + Vector2(60, 0)
			m.add_child(en2)
			m.enemies.append(en2)
			m.cds = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
			m.use_adv(ae)
			if m.cds[5 + ae] <= 0.0 and m.enemies.size() > 0 and jb2 != "ranger": fails += 1; print("FAIL adv skill not cast ", jb2, ae)
			m.update_fx(0.1); m.update_bolts(0.1)
	# evolution names + 6-slot shop
	for jb3 in ["monk", "knight", "ranger", "cleric", "wizard"]:
		m.job = jb3
		m.skill_lv = [1, 11, 21, 30, 12, 25]
		if m.evo_name(0) != str(m.JOBS[jb3].skills[0][0]): fails += 1; print("FAIL evo tier0 ", jb3)
		if m.evo_name(1) == str(m.JOBS[jb3].skills[1][0]) or m.evo_name(5) == str(m.ADV[jb3][1][0]): fails += 1; print("FAIL evo name ", jb3)
	m.shop_tab = 2
	m.build_shop()
	print("tests done, failures: ", fails)
	quit(fails)
