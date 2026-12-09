extends SceneTree
var jobs := [OS.get_environment("SIMJOB")]
var ji := 0
var m = null
var t := 0.0
var lastw := 0
func start_next() -> void:
	if m != null: m.queue_free()
	if ji >= jobs.size():
		quit()
		return
	m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m._ready()
	m.start_job(jobs[ji])
	m.auto_on = true
	m.card_mode = 4
	t = 0.0
	lastw = 0
func _initialize() -> void:
	Engine.time_scale = 4.0
	Fx.base_speed = 4.0
	start_next()
func _process(delta: float) -> bool:
	if m == null: return false
	t += delta
	if m.gold >= 300 and m.phase == "day":
		for i in 6:
			if m.skill_lv[i] < 30 and m.gold >= m.skill_cost(i):
				var rl: int = m.skill_unlock(i) if i < 4 else m.ADV_LEVELS[i - 4]
				if m.level >= rl: m.upgrade_skill(i)
		if m.has_method("buy_enh") and m.gold >= m.enh_cost(): m.buy_enh()
		if m.keep_stage < 9 and m.gold >= m.KEEP_COST[m.keep_stage] and m.tier_ready(): m.buy_keep()
		if m.weapon_lv < 4 and m.gold >= m.weapon_cost() and m.level >= 5 * (m.weapon_lv + 1): m.buy_weapon()
	if m.wave != lastw:
		lastw = m.wave
		print(jobs[ji], " wave ", m.wave, " t=", int(t), " lv ", m.level, " castle ", m.lantern_hp, "/", m.lantern_max, " barrier ", m.barrier_hp, " en ", m.enemies.size(), " kills ", m.total_kills, " ppos ", m.player_pos, " hp ", m.player_hp)
	if int(t*2) != int((t-delta)*2) and m.wave>=2: print("t",int(t)," php ",m.player_hp," en ",m.enemies.size()," lhp ",m.lantern_hp)
	if m.over or t > 240.0:
		print("php ", m.player_hp, " lhp ", m.lantern_hp, " lvl ", m.level); print(jobs[ji], " END over=", m.over, " wave ", m.wave, " t=", int(t), " lv ", m.level)
		ji += 1
		start_next()
	return false
