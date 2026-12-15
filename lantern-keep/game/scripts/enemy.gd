class_name Enemy
extends Node2D
## Monsters: slime, bat, spider, ogre. Walk to the lantern, can be hit/knocked back/cursed.

const CURSE_AC := 10
var kind := "slime"
var hp := 30
var max_hp := 30
var speed := 70.0
var ac := 0
var target := Vector2.ZERO
var knock := Vector2.ZERO
var flash := 0.0
var local_stop := 0.0
var recoil := 0.0
var push_lock := 0.0
var flash_frames := 0
var dead := false
var curse_t := 0.0
var curse_fx := 0.0
var stun_t := 0.0
var frozen := false
var atk_cd := 0.0
var atk_dmg := 5
var reach := 50.0
var element := "fire"
signal died(e)
signal hit_lantern(dmg)
signal hit_player(dmg)
signal shot(origin, dest, dmg)
const AGGRO := 340.0
var chasing := false
var marked := false
var mark_t := 0.0
var shred := 0
var trait_name := ""
var blink_t := 3.0
var shield_hp := 0

# exponential growth up to wave `knee`, then polynomial, so waves up to 100000 never overflow
static func act_grow(wave: int) -> float:
	# stepped by act (10 waves): gentle growth inside an act, a big jump when a new act starts
	if wave <= 150:
		return pow(Data.HP_ACT_STEP, float((wave - 1) / Data.ACT_LEN)) * pow(Data.HP_WAVE_GROW, float((wave - 1) % Data.ACT_LEN))
	return act_grow(150) * pow(float(wave) / 150.0, 6.0)

static func grow(base: float, wave: int, knee: int, power: float) -> float:
	if wave <= knee: return pow(base, wave - 1)
	return pow(base, knee - 1) * pow(float(wave) / float(knee), power)

const NAMES := {
	"slime": {"fire": "Ember Slime", "water": "Brook Slime", "wind": "Gale Slime", "earth": "Moss Slime"},
	"bat": {"fire": "Cinder Bat", "water": "Mist Bat", "wind": "Squall Bat", "earth": "Cave Bat"},
	"spider": {"fire": "Magma Spider", "water": "Frost Spider", "wind": "Razor Spider", "earth": "Stone Spider"},
	"archer": {"fire": "Flame Sniper", "water": "Tide Sniper", "wind": "Gale Sniper", "earth": "Rock Sniper"},
	"ogre": {"fire": "Lava Ogre", "water": "Tidal Ogre", "wind": "Storm Ogre", "earth": "Boulder Ogre"}}
const BOSS_NAMES := ["Grimhorn the Ravager", "Vael Stormcaller", "Morgath Ironjaw", "Seraphine the Hollow", "Ashmaw Devourer"]
var mname := ""
var size_mult := 1.0
var mutant := false
var mtype := "melee"
var mskill_t := 3.0
var big := false
var swing_t := 0.0
var swing_dir := Vector2.RIGHT
const SWING_LIFE := 0.5
const HAND := {"ogre": Vector2(18, -40), "boss": Vector2(30, -85), "spider": Vector2(10, -16), "archer": Vector2(12, -28), "slime": Vector2(8, -10), "bat": Vector2(6, -12)}

func start_swing() -> void:
	swing_t = SWING_LIFE
	swing_dir = ((Fx.player_pos if chasing else target) - position).normalized()
	if swing_dir.length() < 0.1: swing_dir = Vector2.RIGHT

func make_mutant(t: String) -> void:
	mutant = true
	mtype = t
	size_mult = 1.5
	max_hp *= 4
	hp = max_hp
	atk_dmg = int(atk_dmg * 1.5)
	speed *= 1.25
	reach = {"melee": 62.0, "mid": 170.0, "ranged": 330.0}[t]

func make_big() -> void:
	big = true
	size_mult = 2.0
	max_hp *= 3
	hp = max_hp

func setup(k: String, wave: int) -> void:
	kind = k
	element = Fx.force_elem if Fx.force_elem != "" else Fx.ELEMS[randi() % 4]
	if k == "boss": mname = BOSS_NAMES[(maxi(wave, 10) / 10 - 1) % BOSS_NAMES.size()]
	elif k == "bomber": mname = "Bomber"
	else: mname = str(NAMES.get(k, {}).get(element, k))
	var hp_m := 1.0
	var sp_m := 1.0
	match k:
		"bat": hp_m = 0.6; sp_m = 1.7
		"spider": hp_m = 0.9; sp_m = 1.25
		"ogre": hp_m = 3.5; sp_m = 0.55; ac += 2; atk_dmg = 12; reach = 62.0
		"archer": hp_m = 0.8; sp_m = 0.9; atk_dmg = 7; reach = 300.0
		"boss": hp_m = 240.0; sp_m = 0.4; ac += 3; atk_dmg = 20; reach = 90.0
		"bomber": hp_m = 0.7; sp_m = 1.7; atk_dmg = 18; reach = 40.0
	var early := exp(-float(wave - 1) / 4.5)  # tougher first waves that fade out, so power growth is felt
	max_hp = int(minf(38.0 * act_grow(wave) * hp_m * (1.0 + 0.3 * early), 4.0e18))
	hp = max_hp
	ac += int(wave * 0.5)
	speed = (70.0 + minf(wave * 3.0, 60.0)) * sp_m * (1.0 + 0.1 * early)
	atk_dmg = int(minf(atk_dmg * 1.15 * grow(1.125, wave, 150, 3.0) * (1.0 + 0.0 * early), 1.0e12))

func _process(delta: float) -> void:
	if flash_frames > 0:
		flash_frames -= 1
		if flash_frames == 0:
			flash = 0.0
			self_modulate = Color.WHITE
			queue_redraw()
	if dead or Fx.halt: return
	push_lock = maxf(0.0,push_lock-delta)
	if local_stop>0.0:
		var held := minf(local_stop,delta)
		local_stop -= held
		delta -= held
		if delta<=0: return
	if recoil>0.0:
		recoil = maxf(0.0,recoil-delta)
		var squash := pow(recoil/0.14,2.0)*0.15
		scale = Vector2(1.0+squash,1.0-squash)
	if marked:
		mark_t -= delta
		if mark_t <= 0.0: marked = false
	swing_t = maxf(0.0, swing_t - delta)
	curse_fx = maxf(0.0, curse_fx - delta)
	if stun_t > 0.0:
		stun_t -= delta
		if stun_t <= 0.0: frozen = false
		queue_redraw()
		return
	if curse_t > 0.0: curse_t -= delta
	if trait_name == "blink":
		blink_t -= delta
		if blink_t <= 0.0:
			blink_t = 4.0
			position += ((Fx.player_pos if chasing else target) - position).normalized() * 220.0
	chasing = Fx.player_visible and (mutant or position.distance_to(Fx.player_pos) < AGGRO)
	var to := (Fx.player_pos if chasing else target) - position
	if knock.length() > 5.0:
		position += knock * delta
		knock = knock.move_toward(Vector2.ZERO, 900.0 * delta)
	elif to.length() > goal_reach(chasing):
		position += to.normalized() * speed * delta
	else:
		atk_cd -= delta
		if atk_cd <= 0.0:
			atk_cd = 1.0 / 1.3
			start_swing()
			if kind == "bomber":
				if chasing: hit_player.emit(atk_dmg * 3)
				else: hit_lantern.emit(atk_dmg * 4)
				dead = true
				died.emit(self)
				queue_free()
				return
			if kind == "archer":
				atk_cd = 1.7 / 1.3
				shot.emit(position + Vector2(0, -10), (Fx.player_pos if chasing else target), atk_dmg)
			elif chasing: hit_player.emit(atk_dmg)
			else: hit_lantern.emit(atk_dmg)
	if Fx.barrier_r > 0.0:
		var bd: Vector2 = position - Fx.lantern_pos
		var bl := bd.length()
		if bl < Fx.barrier_r: position = Fx.lantern_pos + (bd / bl if bl > 0.5 else Vector2.RIGHT) * Fx.barrier_r
	if Fx.player_solid:
		var pd: Vector2 = position - Fx.player_pos
		var pl := pd.length()
		var minr := 38.0 if kind != "boss" else 70.0
		if pl < minr: position = Fx.player_pos + (pd / pl if pl > 0.5 else Vector2.RIGHT) * minr
	# The fixed camera shows all four gates, including the one opposite the hero.
	queue_redraw()

func goal_reach(chase: bool) -> float:
	if chase or kind == "archer" or Fx.barrier_r <= 0.0: return reach
	# melee monsters stop at the barrier edge and hit it
	return Fx.barrier_r + 10.0

func cur_ac() -> int:
	return ac - shred - (CURSE_AC if curse_t > 0.0 else 0)

func impact_flash() -> void:
	flash_frames = 2
	flash = 0.03
	self_modulate = Color(5,5,5,1)
	queue_redraw()

func take_hit(dmg: int, dir: Vector2, force: float) -> void:
	if dead: return
	if true:
		var m := Fx.dmg_mult * Fx.temp_mult * Fx.elem_mult(element) * (Fx.skill_boost if Fx.skill_t > 0.0 else 1.0)
		Fx.last_crit = randf() < Fx.crit_chance
		if Fx.last_crit: m *= 2.0
		Fx.last_mult = m
		dmg = maxi(1, int(dmg * m) - cur_ac())
	if kind == "boss": dmg = mini(dmg, maxi(1, int(max_hp * 0.04)))
	if shield_hp > 0:
		var ab := mini(shield_hp, dmg)
		shield_hp -= ab
		dmg -= ab
		if dmg <= 0:
			impact_flash()
			return
	hp -= dmg
	impact_flash()
	var boss := kind=="boss"
	if boss or Fx.last_crit:
		if is_inside_tree(): Fx.hitstop(get_tree(),0.065 if boss else 0.04)
	elif force>0.0 and push_lock<=0.0:
		local_stop = 0.02
	# Subsequent zero-force strikes cannot cancel a combo's first impulse.
	if force>0.0 and push_lock<=0.0 and not boss:
		knock = dir.normalized()*minf(force,245.0)*(0.3 if kind=="ogre" else 1.0)
		push_lock = 0.34
	recoil = 0.14
	scale = Vector2(1.15,0.85)
	if hp <= 0:
		dead = true
		died.emit(self)
		var t := create_tween()
		t.tween_property(self, "modulate:a", 0.0, 0.2)
		t.tween_callback(queue_free)

func _col(normal: Color) -> Color:
	if flash > 0.0: return Color.WHITE
	if curse_t > 0.0: return Color(0.85, 0.12, 0.12)
	if frozen and stun_t > 0.0: return Color(0.6, 0.85, 1.0)
	return normal

const AI_CFG := {
	"slime": {"y": 16.0, "sh": 20.0, "fly": 0.0, "bar": -46.0},
	"bat": {"y": 4.0, "sh": 16.0, "fly": 8.0, "bar": -56.0},
	"spider": {"y": 14.0, "sh": 22.0, "fly": 0.0, "bar": -44.0},
	"archer": {"y": 18.0, "sh": 18.0, "fly": 0.0, "bar": -66.0},
	"ogre": {"y": 28.0, "sh": 34.0, "fly": 0.0, "bar": -86.0},
	"boss": {"y": 40.0, "sh": 70.0, "fly": 0.0, "bar": -170.0},
	"bomber": {"y": 4.0, "sh": 16.0, "fly": 8.0, "bar": -56.0},
}

var walk_acc := 0.0
var walk_lp := Vector2.ZERO

func draw_weapon_fx(flipped: bool, by: float, lunge: Vector2) -> void:
	var sgn := -1.0 if flipped else 1.0
	var h: Vector2 = HAND.get(kind, Vector2(10, -20))
	var hand := Vector2(h.x * sgn, by + h.y) + lunge
	var caster: bool = mutant and mtype != "melee"
	var wlen := 0.0
	var wcol := Color(0.8, 0.85, 0.95)
	var style := "none"
	if kind == "ogre":
		wlen = 104.0; style = "club"
	elif kind == "boss":
		wlen = 190.0; style = "sword"; wcol = Color(0.85, 0.9, 1.0)
	elif mutant and mtype == "melee":
		wlen = 88.0; style = "sword" if get_instance_id() % 2 == 0 else "spear"; wcol = Color(0.85, 0.6, 1.0)
	elif caster:
		wlen = 74.0; style = "staff"
	elif kind == "spider":
		wlen = 42.0; style = "claw"
	if kind == "archer" and swing_t > 0.0:
		var ak: float = 1.0 - swing_t / SWING_LIFE
		var ad := swing_dir
		var bp := hand + ad * 14.0
		var pull: float = 10.0 * (1.0 - ak) if ak < 0.4 else 0.0
		draw_line(bp + ad.rotated(1.2) * 18.0, bp - ad * pull, Color(0.9, 0.9, 0.8), 2.0)
		draw_line(bp + ad.rotated(-1.2) * 18.0, bp - ad * pull, Color(0.9, 0.9, 0.8), 2.0)
		if ak > 0.35: draw_line(bp, bp + ad * 70.0 * (ak - 0.35) * 2.0, Color(1.0, 0.95, 0.7, 1.0 - ak), 3.0)
		return
	if style == "none": return
	if (kind == "ogre" or kind == "boss") and Fx.use_sprites and Fx.tex("ai_" + kind) != null:
		# the art already carries the weapon: only a trailing arc while swinging, no second club
		if swing_t > 0.0:
			var ak2: float = 1.0 - swing_t / SWING_LIFE
			var ba: float = swing_dir.angle()
			var ca: float = ba + lerpf(-1.4, 1.0, ak2) * sgn
			draw_arc(hand, wlen * 0.7, ca - 0.9 * sgn if sgn > 0.0 else ca, ca if sgn > 0.0 else ca + 0.9, 12, Color(wcol.r, wcol.g, wcol.b, 0.7 * (1.0 - ak2)), 6.0)
		return
	var base_ang: float = swing_dir.angle()
	var k: float = 1.0 - swing_t / SWING_LIFE if swing_t > 0.0 else -1.0
	var idle_ang: float = (-PI / 2.0 + 0.35 * sgn) if style != "claw" else (base_ang - 0.8 * sgn)
	var ang := idle_ang
	var a0: float = base_ang - 1.7 * sgn
	var a1: float = base_ang + 0.9 * sgn
	if k >= 0.0:
		var kk: float = clampf(k / 0.7, 0.0, 1.0)
		if style == "staff":
			ang = lerpf(idle_ang, base_ang, minf(1.0, k * 3.0))
		elif style == "spear":
			ang = lerpf(idle_ang, base_ang, minf(1.0, k * 4.0))
			var th: float = sin(clampf((k - 0.2) / 0.5, 0.0, 1.0) * PI)
			hand += Vector2.from_angle(base_ang) * (-18.0 * minf(k * 5.0, 1.0) * (1.0 - th) + 50.0 * th)
			if th > 0.1:
				draw_line(hand + Vector2.from_angle(base_ang) * wlen, hand + Vector2.from_angle(base_ang) * (wlen + 70.0 * th), Color(1, 1, 1, 0.8 * th), 5.0)
		else:
			ang = lerpf(a0, a1, pow(kk, 0.6)) if k > 0.15 else lerpf(idle_ang, a0, k / 0.15)
			if k > 0.15 and k < 0.75:
				var tr_a: float = 0.6 * (1.0 - k)
				draw_arc(hand, wlen * 0.9, minf(a0, ang), maxf(a0, ang), 20, Color(wcol.r, wcol.g, wcol.b, minf(1.0, tr_a * 1.5)), 24.0)
				draw_arc(hand, wlen * 1.0, minf(a0, ang), maxf(a0, ang), 20, Color(1, 1, 1, tr_a), 5.0)
	var dirv := Vector2.from_angle(ang)
	var tip := hand + dirv * wlen
	match style:
		"club":
			draw_line(hand, tip, Color(0.4, 0.27, 0.14), 13.0)
			draw_circle(tip, 17.0, Color(0.34, 0.22, 0.11))
			draw_circle(tip + Vector2(-3, -3), 3.0, Color(0.5, 0.36, 0.2))
		"spear":
			draw_line(hand - dirv * 24.0, tip, Color(0.45, 0.32, 0.2), 6.0)
			draw_colored_polygon(PackedVector2Array([tip + dirv * 26.0, tip + dirv.orthogonal() * 8.0, tip - dirv.orthogonal() * 8.0]), wcol)
		"sword":
			draw_line(hand - dirv * 8.0, hand + dirv * 4.0, Color(0.4, 0.3, 0.2), 6.0)
			draw_line(hand + dirv.orthogonal() * 8.0, hand - dirv.orthogonal() * 8.0, Color(0.9, 0.75, 0.3), 4.0)
			draw_line(hand + dirv * 4.0, tip, wcol, 11.0 if kind != "boss" else 20.0)
			draw_line(hand + dirv * 6.0, tip, Color(1, 1, 1, 0.85), 2.0)
		"staff":
			draw_line(hand - dirv * 10.0, tip, Color(0.4, 0.3, 0.2), 4.0)
			var pulse: float = 0.5 + 0.5 * sin(Time.get_ticks_msec() * 0.01)
			var flare: float = (1.0 - k) * 8.0 if k >= 0.0 else 0.0
			draw_circle(tip, 9.0 + flare + 2.0 * pulse, Color(0.8, 0.4, 1.0, 0.35))
			draw_circle(tip, 5.0 + flare * 0.5, Color(0.95, 0.7, 1.0))
		"claw":
			for ci in 2:
				var cd := Vector2.from_angle(ang + (ci - 0.5) * 0.5)
				draw_line(hand, hand + cd * wlen, Color(0.85, 0.85, 0.8), 4.0)

func _legacy_draw() -> float:
	var bar_y := -34.0
	var bob := sin(Time.get_ticks_msec() * 0.01 + position.x) * 2.0
	match kind:
		"slime":
			draw_rect(Rect2(-16, 14, 32, 4), Color(0, 0, 0, 0.35))
			draw_circle(Vector2(0, 2 + bob), 17, _col(Color(0.3, 0.75, 0.3)))
			draw_rect(Rect2(-17, 2 + bob, 34, 15), _col(Color(0.3, 0.75, 0.3)))
			draw_circle(Vector2(-6, -3 + bob), 4, Color.WHITE)
			draw_circle(Vector2(6, -3 + bob), 4, Color.WHITE)
			draw_circle(Vector2(-6, -3 + bob), 2, Color.BLACK)
			draw_circle(Vector2(6, -3 + bob), 2, Color.BLACK)
			draw_circle(Vector2(-8, -8 + bob), 3, Color(1, 1, 1, 0.4))
			bar_y = -30.0
		"bat":
			var fl := sin(Time.get_ticks_msec() * 0.03) * 8.0
			var c := _col(Color(0.35, 0.2, 0.45))
			draw_colored_polygon(PackedVector2Array([Vector2(0, -4), Vector2(-30, -14 - fl), Vector2(-22, 4), Vector2(-8, 2)]), c)
			draw_colored_polygon(PackedVector2Array([Vector2(0, -4), Vector2(30, -14 - fl), Vector2(22, 4), Vector2(8, 2)]), c)
			draw_circle(Vector2(0, -2), 10, c.darkened(0.2))
			draw_colored_polygon(PackedVector2Array([Vector2(-8, -8), Vector2(-5, -18), Vector2(-2, -9)]), c)
			draw_colored_polygon(PackedVector2Array([Vector2(8, -8), Vector2(5, -18), Vector2(2, -9)]), c)
			draw_circle(Vector2(-4, -3), 2, Color(1, 0.2, 0.2))
			draw_circle(Vector2(4, -3), 2, Color(1, 0.2, 0.2))
			bar_y = -34.0
		"spider":
			var c := _col(Color(0.25, 0.2, 0.22))
			for i in 4:
				var yy := -8.0 + i * 6.0
				var wig := sin(Time.get_ticks_msec() * 0.02 + i) * 3.0
				draw_line(Vector2(-8, yy), Vector2(-24, yy - 8 + wig), c, 3)
				draw_line(Vector2(8, yy), Vector2(24, yy - 8 - wig), c, 3)
			draw_circle(Vector2(0, 4), 13, c)
			draw_circle(Vector2(0, -8), 9, c.lightened(0.1))
			draw_circle(Vector2(-3, -10), 2, Color(1, 0.15, 0.15))
			draw_circle(Vector2(3, -10), 2, Color(1, 0.15, 0.15))
			bar_y = -30.0
		"archer":
			var c := _col(Color(0.5, 0.18, 0.22))
			draw_rect(Rect2(-14, 4, 28, 3), Color(0, 0, 0, 0.35))
			draw_rect(Rect2(-9, -6, 18, 22), c)
			draw_rect(Rect2(-9, 14, 7, 8), c.darkened(0.3))
			draw_rect(Rect2(2, 14, 7, 8), c.darkened(0.3))
			draw_circle(Vector2(0, -14), 9, c.lightened(0.15))
			draw_colored_polygon(PackedVector2Array([Vector2(-10, -14), Vector2(0, -28), Vector2(10, -14)]), c.darkened(0.25))
			draw_circle(Vector2(-3, -13), 2, Color(1.0, 0.8, 0.2))
			draw_circle(Vector2(3, -13), 2, Color(1.0, 0.8, 0.2))
			var aim: Vector2 = ((Fx.player_pos if chasing else target) - position).normalized()
			draw_arc(Vector2(0, 2) + aim * 14.0, 16, aim.angle() - 1.2, aim.angle() + 1.2, 12, Color(0.6, 0.4, 0.2), 3)
			draw_line(Vector2(0, 2) + aim * 14.0 + aim.rotated(1.2) * 16.0, Vector2(0, 2) + aim * 14.0 + aim.rotated(-1.2) * 16.0, Color(0.9, 0.9, 0.9), 1)
			bar_y = -40.0
		"ogre", "boss":
			var sc := 1.0 if kind == "ogre" else 1.8
			draw_set_transform(Vector2.ZERO, 0.0, Vector2(sc, sc) * size_mult)
			draw_rect(Rect2(-24, 26, 48, 6), Color(0, 0, 0, 0.35))
			var c := _col(Color(0.45, 0.5, 0.3) if kind == "ogre" else Color(0.55, 0.22, 0.28))
			draw_rect(Rect2(-18, 16, 12, 14), c.darkened(0.3))
			draw_rect(Rect2(6, 16, 12, 14), c.darkened(0.3))
			draw_rect(Rect2(-24, -16, 48, 36), c)
			draw_rect(Rect2(-32, -12, 10, 26), c)
			draw_rect(Rect2(22, -12, 10, 26), c)
			draw_rect(Rect2(26, -30, 8, 34), Color(0.4, 0.28, 0.15))
			draw_circle(Vector2(30, -32), 10, Color(0.4, 0.28, 0.15))
			draw_rect(Rect2(-13, -36, 26, 22), c.lightened(0.1))
			draw_rect(Rect2(-9, -30, 5, 5), Color(1, 0.8, 0.1))
			draw_rect(Rect2(4, -30, 5, 5), Color(1, 0.8, 0.1))
			draw_rect(Rect2(-8, -20, 4, 6), Color.WHITE)
			draw_rect(Rect2(4, -20, 4, 6), Color.WHITE)
			if kind == "boss":
				draw_colored_polygon(PackedVector2Array([Vector2(-13, -36), Vector2(-13, -50), Vector2(-6, -42), Vector2(0, -54), Vector2(6, -42), Vector2(13, -50), Vector2(13, -36)]), Color(1.0, 0.85, 0.2))
			draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE * size_mult)
			bar_y = -52.0 * sc - (12.0 if kind == "boss" else 0.0)
	return bar_y

func _draw() -> void:
	if size_mult != 1.0: draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE * size_mult)
	var bar_y := -34.0
	var bob := sin(Time.get_ticks_msec() * 0.01 + position.x) * 2.0
	var ai_t: float = Time.get_ticks_msec() * 0.001 + position.x * 0.02
	match kind:
		"slime", "bat", "spider", "archer", "ogre", "boss":
			if Fx.use_sprites and Fx.tex("ai_" + kind) != null:
				var cfg: Dictionary = AI_CFG[kind]
				var ft := Fx.player_pos.x < position.x
				var fl: float = cfg.fly
				var by: float = cfg.y + (-fl * (0.5 + 0.5 * sin(ai_t * 6.0)) if fl > 0.0 else 0.0)
				Fx.shadow(self, Vector2(0, cfg.y), cfg.sh, 1.0)
				var sq := 1.0 + 0.05 * sin(ai_t * (9.0 if kind != "ogre" and kind != "boss" else 4.0))
				var sk: float = 1.0 - swing_t / SWING_LIFE if swing_t > 0.0 else 1.0
				var lunge := Vector2.ZERO
				var wtilt := 0.0
				if swing_t > 0.0:
					var sh: float = sin(clampf(sk, 0.0, 1.0) * PI)
					lunge = swing_dir * (14.0 if kind != "archer" else -8.0) * sh
					wtilt = (0.22 if kind != "archer" else -0.1) * sh * (-1.0 if ft else 1.0)
				if not (swing_t <= 0.0 and stun_t <= 0.0): walk_lp = position
				var wk := {"spider": [16.0, 6.0], "archer": [9.0, 5.0], "ogre": [6.0, 7.0], "boss": [5.0, 9.0]}
				if wk.has(kind) and swing_t <= 0.0 and stun_t <= 0.0:
					walk_acc += position.distance_to(walk_lp)
					walk_lp = position
					var wph: float = walk_acc * float(wk[kind][0]) * 0.01
					var hop: float = -absf(sin(wph)) * (3.0 if kind == "ogre" or kind == "boss" else 1.5)
					Fx.ai_draw_walk(self, "ai_" + kind, Vector2(0, by), ft, _col(Color.WHITE), 0.5, hop, 0.04 * sin(wph), 1.0, 1.0, Vector2.ZERO, wph, float(wk[kind][1]), 0.6)
				else:
					Fx.ai_draw(self, "ai_" + ("bat" if kind == "bomber" else kind), Vector2(0, by), ft, _col(Color(1.0, 0.55, 0.3) if kind == "bomber" else Color.WHITE), 0.5, 0.0, (0.05 * sin(ai_t * 8.0) if kind == "spider" else 0.0) + wtilt, 2.0 - sq if kind == "slime" else 1.0, sq if kind == "slime" else 1.0 + (sq - 1.0) * 0.5, lunge)
				draw_weapon_fx(ft, by, lunge)
				bar_y = cfg.bar
			else:
				bar_y = _legacy_draw()
		_:
			bar_y = _legacy_draw()
	if marked:
		var mc := Vector2(0, bar_y - 40)
		draw_line(mc + Vector2(-8, -8), mc + Vector2(8, 8), Color(0.75, 0.35, 1.0), 4)
		draw_line(mc + Vector2(8, -8), mc + Vector2(-8, 8), Color(0.75, 0.35, 1.0), 4)
		draw_arc(mc, 12.0, 0, TAU, 14, Color(0.9, 0.6, 1.0, 0.8), 2)
	if shield_hp > 0:
		draw_arc(Vector2(0, bar_y + 40), 36.0 * size_mult, 0, TAU, 24, Color(0.5, 0.8, 1.0, 0.8), 3)
	if curse_fx > 0.0:
		var k := 1.0 - curse_fx / 0.8
		var cc := Vector2(0, bar_y - 20 - 18 * k)
		var rc := Color(1.0, 0.1, 0.1, 1.0 - k)
		draw_arc(cc, 14 + 6 * k, 0, TAU, 16, rc, 3)
		draw_line(cc + Vector2(-9, -9), cc + Vector2(9, 9), rc, 3)
		draw_line(cc + Vector2(9, -9), cc + Vector2(-9, 9), rc, 3)
		draw_circle(cc, 5, Color(0.6, 0.0, 0.0, 1.0 - k))
	var w := 40.0 if (kind != "ogre" and kind != "boss") else (56.0 if kind == "ogre" else 110.0)
	var ratio := clampf(float(hp) / max_hp, 0.0, 1.0)
	draw_rect(Rect2(-w / 2 - 1, bar_y - 1, w + 2, 8), Color.BLACK)
	draw_rect(Rect2(-w / 2, bar_y, w * ratio, 6), Color(0.9, 0.15, 0.15))
	if stun_t > 0.0:
		var sa := Time.get_ticks_msec() * 0.008
		for si in 3:
			draw_circle(Vector2(cos(sa + si * 2.1) * 14.0, bar_y - 12 + sin(sa + si * 2.1) * 4.0), 3, Color(1.0, 0.95, 0.3))
	var ec := Fx.elem_color(element)
	draw_circle(Vector2(w / 2 + 7, bar_y + 3), 5, ec)
	draw_arc(Vector2(w / 2 + 7, bar_y + 3), 5, 0, TAU, 12, Color.BLACK, 1.0)
	if mutant:
		var pa := 0.25 + 0.15 * sin(Time.get_ticks_msec() * 0.008)
		draw_circle(Vector2(0, bar_y + 40), 40.0, Color(0.7, 0.2, 1.0, pa))
		draw_arc(Vector2(0, bar_y + 40), 40.0, 0, TAU, 24, Color(0.9, 0.5, 1.0, 0.8), 2.0)
	var nmc := Color(1.0, 0.85, 0.4) if kind == "boss" else (Color(0.9, 0.5, 1.0) if mutant else Color(0.85, 0.9, 1.0, 0.8))
	var ntxt: String = (Fx.L("Rare Mutant") + " " if mutant else "") + (Fx.L("Giant") + " " if big else "") + (Fx.L({"split": "Splitter", "shield": "Shielded", "blink": "Blinker"}.get(trait_name, trait_name)) + " " if trait_name != "" else "") + Fx.L(mname)
	draw_string(ThemeDB.fallback_font, Vector2(-w / 2, bar_y - 18), ntxt, HORIZONTAL_ALIGNMENT_LEFT, -1, 15 if kind == "boss" else 11, nmc)
	var acc := Color(1.0, 0.4, 0.4) if curse_t > 0.0 else Color(0.8, 0.85, 0.9)
	draw_string(ThemeDB.fallback_font, Vector2(-14, bar_y - 4), "AC %d" % cur_ac(), HORIZONTAL_ALIGNMENT_LEFT, -1, 13, acc)
