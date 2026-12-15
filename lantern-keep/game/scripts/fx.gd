class_name Fx
extends RefCounted
static var base_speed := 1.0
static var barrier_r := 0.0
static var lantern_pos := Vector2(1100, 619)
static var dmg_mult := 1.0
static var skill_boost := 1.0
static var temp_mult := 1.0
static var skill_t := 0.0
static var last_mult := 1.0
static var hero_elem := "earth"
static var necklace := false
static var force_elem := ""
static var halt := false
static var player_solid := false
static var hero_tier := 0
static var power := 0.0
static var int_mult := 1.0
static var use_sprites := true
static var pixel_skin := true
static var base_skin := true  # new base-character look for the player (F9 switches back to the old art)
static var player_draw := false
static var _tex := {}
static var punch_prog := 1.0
static var hero_moving := false

static func tex(n: String):
	if n.ends_with("_sil") and not _tex.has(n):
		# solid-white silhouette of a sprite, tinted at draw time for glows and auras
		var src = tex(n.substr(0, n.length() - 4))
		if src == null:
			_tex[n] = null
		else:
			var img: Image = src.get_image()
			img.convert(Image.FORMAT_RGBA8)
			for yy in img.get_height():
				for xx in img.get_width():
					var px := img.get_pixel(xx, yy)
					img.set_pixel(xx, yy, Color(1, 1, 1, px.a))
			_tex[n] = ImageTexture.create_from_image(img)
	if not _tex.has(n):
		var path := "res://art/%s.png" % n
		if not ResourceLoader.exists(path): path = "res://art/%s.jpg" % n
		_tex[n] = load(path) if ResourceLoader.exists(path) else null
	return _tex[n]

# draw one frame of a sprite sheet; pos = ground contact point, feet_y = art row of the feet
static func spr(ci: CanvasItem, name: String, fi: int, fw: int, fh: int, feet_y: float, pos: Vector2, sc: float, flip: bool, col := Color.WHITE) -> bool:
	var t = tex(name)
	if t == null: return false
	ci.draw_set_transform(pos, 0.0, Vector2(sc * (-1.0 if flip else 1.0), sc))
	ci.draw_texture_rect_region(t, Rect2(-fw / 2.0, -feet_y, fw, fh), Rect2(fi * fw, 0, fw, fh), col)
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	return true

static func shadow(ci: CanvasItem, pos: Vector2, r: float, a: float) -> void:
	ci.draw_set_transform(pos, 0.0, Vector2(1.0, 0.35))
	ci.draw_circle(Vector2.ZERO, r, Color(0, 0, 0, 0.38 * a))
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

static var gear_tier := {}
static var rage_aura := false
# job-mode aura colours (outer -> inner), one per class; knight keeps the original crimson flame
const AURA_BASE := {
	"knight": [Color(0.8, 0.02, 0.0), Color(1.0, 0.1, 0.03), Color(1.0, 0.35, 0.06), Color(1.0, 0.7, 0.2)],
	"monk": [Color(0.6, 0.15, 0.0), Color(0.95, 0.35, 0.0), Color(1.0, 0.6, 0.1), Color(1.0, 0.85, 0.35)],
	"ranger": [Color(0.35, 0.0, 0.5), Color(0.55, 0.1, 0.8), Color(0.75, 0.3, 1.0), Color(0.9, 0.7, 1.0)],
	"bowman": [Color(0.0, 0.45, 0.25), Color(0.1, 0.7, 0.4), Color(0.4, 0.95, 0.6), Color(0.85, 1.0, 0.8)],
	"cleric": [Color(0.7, 0.55, 0.05), Color(1.0, 0.8, 0.2), Color(1.0, 0.92, 0.5), Color(1.0, 1.0, 0.85)],
	"wizard": [Color(0.05, 0.1, 0.6), Color(0.15, 0.3, 0.95), Color(0.35, 0.6, 1.0), Color(0.8, 0.92, 1.0)],
}
const AURA_SPARK := {"knight": [1.0, 0.4, 0.08], "monk": [1.0, 0.55, 0.1], "ranger": [0.7, 0.2, 1.0], "bowman": [0.3, 0.9, 0.5], "cleric": [1.0, 0.85, 0.3], "wizard": [0.3, 0.55, 1.0]}
const AURA_A := [0.28, 0.38, 0.5, 0.55]
static func aura_layers(style: String) -> Array:
	var cols: Array = AURA_BASE.get(style, AURA_BASE["knight"])
	var sizes := [1.20, 1.13, 1.08, 1.04]
	var out: Array = []
	for i in 4:
		var c: Color = cols[i]
		out.append([sizes[i], Color(c.r, c.g, c.b, AURA_A[i]), 1.3 * i])
	return out
static var hero_rank := 0
const GEAR_SLOTS_FX := ["cape", "armor", "helm", "gloves", "boots"]
const KO := preload("res://scripts/ko.gd")
static var lang := "ko"

# one painted sprite per hero/monster, animated with squash, bob, tilt and a lunge on every attack
static func ai_draw(ci: CanvasItem, name: String, pos: Vector2, flip: bool, col: Color, sc: float, bob: float, tilt: float, sx: float, sy: float, off := Vector2.ZERO) -> bool:
	var t = tex(name)
	if t == null: return false
	var w: float = t.get_width() * sc
	var h: float = t.get_height() * sc
	var sgn := -1.0 if flip else 1.0
	ci.draw_set_transform(pos + off + Vector2(0, bob), tilt * sgn, Vector2(sx * sgn, sy))
	ci.draw_texture_rect(t, Rect2(-w / 2.0, -h, w, h), false, col)
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	return true

# walking: the body stays whole, the lower quarter is cut in two halves that step up and forward in turn
static func ai_draw_walk(ci: CanvasItem, name: String, pos: Vector2, flip: bool, col: Color, sc: float, bob: float, tilt: float, sx: float, sy: float, off: Vector2, ph: float, amp: float, stride := 0.5) -> bool:
	var t = tex(name)
	if t == null: return false
	var tw: float = t.get_width()
	var th: float = t.get_height()
	var w: float = tw * sc
	var h: float = th * sc
	var sgn := -1.0 if flip else 1.0
	var cut := 0.74
	var yc: float = th * cut
	ci.draw_set_transform(pos + off + Vector2(0, bob), tilt * sgn, Vector2(sx * sgn, sy))
	for side in 2:
		var sp: float = sin(ph + float(side) * PI)
		var lift: float = maxf(0.0, sp)
		var dx: float = sp * amp * stride
		var src := Rect2(float(side) * tw / 2.0, yc - 1.0, tw / 2.0, th - yc + 1.0)
		var dst := Rect2(-w / 2.0 + float(side) * w / 2.0 + dx, -h * (1.0 - cut) - lift * amp - sc, w / 2.0, h * (1.0 - cut) + sc)
		ci.draw_texture_rect_region(t, dst, src, col)
	ci.draw_texture_rect_region(t, Rect2(-w / 2.0, -h, w, h * (cut + 0.07)), Rect2(0.0, 0.0, tw, th * (cut + 0.07)), col)
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	return true

static func ai_hero(ci: CanvasItem, p: Vector2, fx: float, style: String, pose: String, flash: bool, a: float) -> void:
	var tm := Time.get_ticks_msec() * 0.001
	var feet := p + Vector2(0, 26)
	var flip := fx < 0.0
	var sgn := -1.0 if flip else 1.0
	var col := Color(1, 1, 1, a) if not flash else Color(3, 3, 3, a)
	var pulse := 0.5 + 0.5 * sin(tm * 4.0)
	var epics := 0
	var rares := 0
	for k in gear_tier:
		if gear_tier[k] == 2: epics += 1
		elif gear_tier[k] == 1: rares += 1
	var ac := elem_color(hero_elem)
	if hero_rank >= 1 or epics > 0:
		var ar := 44.0 + 10.0 * hero_rank + 4.0 * epics
		ci.draw_circle(p + Vector2(0, 8), ar, Color(ac.r, ac.g, ac.b, (0.07 + 0.03 * hero_rank + 0.015 * epics) * a))
		ci.draw_arc(p + Vector2(0, 8), ar + 2.0 * pulse, 0.0, TAU, 40, Color(ac.r, ac.g, ac.b, (0.35 + 0.15 * hero_rank) * a), 2.0)
		for k in 3 + 2 * hero_rank:
			var an := tm * (1.2 + 0.2 * k) + k * TAU / float(3 + 2 * hero_rank)
			ci.draw_circle(p + Vector2(cos(an) * (ar + 6.0), sin(an) * (ar * 0.5) + 8.0), 2.5 + hero_rank, Color(1.0, 0.95, 0.7, 0.8 * a))
	shadow(ci, feet, 24.0 + 3.0 * hero_tier, a)
	if base_skin and player_draw:  # darker round ground shadow that hugs the feet (base look)
		var shw: float = 20.0 + 2.0 * hero_tier + (-1.5 if hero_moving and fposmod((tm if walk_override < 0.0 else walk_override) * 13.0, PI) < 0.8 else 0.0)
		ci.draw_set_transform(feet + Vector2(0, -1), 0.0, Vector2(1.0, 0.38))
		ci.draw_circle(Vector2.ZERO, shw, Color(0.04, 0.05, 0.14, 0.5 * a))
		ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	var bob := 0.0
	var tilt := 0.0
	var sx := 1.0
	var sy := 1.0
	var off := Vector2.ZERO
	if hero_moving:
		var ph := tm * 13.0
		bob = -absf(sin(ph)) * 6.0
		tilt = sin(ph) * 0.07
		sy = 1.0 + 0.03 * sin(ph * 2.0)
		sx = 1.0 - 0.02 * sin(ph * 2.0)
	else:
		var br := sin(tm * 2.6)
		sy = 1.0 + 0.025 * br
		sx = 1.0 - 0.012 * br
	if punch_prog < 1.0:  # the whole body swings with the weapon
		var impact := sin(punch_prog*PI)*0.055
		sx += impact
		sy -= impact
		var ln := swing_lean(style)
		tilt += ln.x
		off.x += sgn * ln.y
	var sc := (0.75 + 0.02 * hero_tier)
	var pl_skin: bool = base_skin and player_draw and tex("pl_" + style) != null  # PixelLab 8-direction pixel art (preferred)
	var job_skin: bool = pl_skin or (base_skin and player_draw and tex("pj_" + style) != null)  # per-job 8-direction look
	var is_base: bool = base_skin and player_draw and (job_skin or tex("px_base") != null)
	var tstyle: String = style if job_skin else ("base" if is_base else style)
	var px: bool = is_base or (pixel_skin and tex("px_" + style) != null)
	var name := ("pl_" if pl_skin else "pj_" if job_skin else ("px_" if px else "ai_")) + tstyle
	var gsc := sc
	if is_base: sc *= 1.067
	elif px: sc *= 128.0 / 100.0
	if is_base:
		if face_vy > 0.8: name += "_front"
		elif face_vy > 0.3: name += "_df"
		elif face_vy < -0.8: name += "_back"
		elif face_vy < -0.3: name += "_db"
	elif face_vy < -0.45 and tex(name + "_back") != null: name += "_back"
	elif face_vy > 0.5 and tex(name + "_front") != null: name += "_front"
	# glow behind the sprite for rare / epic gear
	if rares + epics > 0:
		var gcol := Color(0.55, 0.8, 1.0, (0.22 + 0.12 * pulse) * a) if epics == 0 else Color(0.85, 0.55, 1.0, (0.30 + 0.15 * pulse) * a)
		for d in [Vector2(2, 0), Vector2(-2, 0), Vector2(0, 2), Vector2(0, -2)]:
			ai_draw(ci, name, feet, flip, gcol, sc * 1.03, bob, tilt, sx, sy, off + d)
	var gh := 128.0 * gsc
	var gfeet := feet + off + Vector2(0, bob)
	var gview: String = name.substr(("ai_" + tstyle).length())
	if is_base and gview == "_df": gview = "_front"
	elif is_base and gview == "_db": gview = "_back"
	var base_walk := ""
	if is_base and not job_skin and hero_moving:
		var vtag := "s"
		if gview == "_front": vtag = "f"
		elif gview == "_back": vtag = "b"
		var wph: float = (tm if walk_override < 0.0 else walk_override) * 13.0
		base_walk = "base_walk_%s_%d" % [vtag, int(fposmod(wph, TAU) / TAU * 6.0) % 6]
		if tex(base_walk) == null: base_walk = ""
		else:
			bob = 0.0; tilt = 0.0; sx = 1.0; sy = 1.0
			gfeet = feet + off
	if not is_base: gear_overlay_t(ci, gfeet, gh, flip, a, gview, true, tilt, sx, sy)
	if rage_aura and player_draw:
		# flame aura that hugs the body outline, like a super form: stacked tinted copies of the sprite that lick upward
		var layers := aura_layers(style)
		for ly in layers:
			var wob: float = sin(tm * 11.0 + float(ly[2])) * 2.5
			var rise: float = (3.0 + 4.0 * (0.5 + 0.5 * sin(tm * 8.0 + float(ly[2])))) * float(ly[0])
			var lc: Color = ly[1]
			lc.a *= a
			ai_draw(ci, name + "_sil", feet, flip, lc, sc * float(ly[0]), bob - rise, tilt, sx, sy, off + Vector2(wob, 0.0))
			ai_draw(ci, name + "_sil", feet, flip, Color(lc.r, lc.g, lc.b, lc.a * 0.6), sc * float(ly[0]) * 0.98, bob - rise * 1.8, tilt, sx, sy, off + Vector2(-wob, 0.0))
		var spk: Array = AURA_SPARK.get(style, [1.0, 0.4, 0.08])
		for ei in 14:
			var ph3 := fmod(tm * 1.3 + ei * 0.29, 1.0)
			ci.draw_circle(p + Vector2(sin(ei * 2.7 + tm * 3.0) * 20.0, 28.0 - ph3 * 80.0), 3.2 * (1.0 - ph3) + 0.6, Color(spk[0], spk[1] + 0.4 * ph3, spk[2], (1.0 - ph3) * a))
	if base_walk != "":
		ai_draw(ci, base_walk, feet, flip, col, sc, 0.0, 0.0, 1.0, 1.0, off)
	elif hero_moving:
		var robed: bool = style == "wizard" or style == "cleric"
		ai_draw_walk(ci, name, feet, flip, col, sc, bob, tilt, sx, sy, off, (tm if walk_override < 0.0 else walk_override) * 13.0, 3.0 if robed else 6.0, 0.25 if robed else 0.5)
	else:
		ai_draw(ci, name, feet, flip, col, sc, bob, tilt, sx, sy, off)
	if not is_base: gear_overlay_t(ci, gfeet, gh, flip, a, gview, false, tilt, sx, sy)
	if not px: ai_parts(ci, style, name.substr(("ai_" + style).length()), feet + off, flip, col, sc, bob, tilt, sx, sy, a)
	if px and punch_prog < 1.0: px_attack_fx(ci, style, feet + off + Vector2(0, bob), sgn, a)
	for k in epics * 2:
		var ph2 := fmod(tm * 0.8 + k * 0.37, 1.0)
		ci.draw_circle(p + Vector2(sin(k * 2.3 + tm) * 14.0, 22.0 - ph2 * 56.0), 2.0 * (1.0 - ph2) + 0.6, Color(0.85, 0.6, 1.0, (1.0 - ph2) * a))

static var atk_side := 0
static var walk_override := -1.0

# (body tilt, forward shift) during an attack, in step with the weapon animation
static func swing_lean(style: String) -> Vector2:
	var pr: float = punch_prog
	var k := sin(pr * PI)
	match style:
		"knight":
			if pr < 0.2: return Vector2(lerpf(0.0, -0.2, pr / 0.2), lerpf(0.0, -6.0, pr / 0.2))
			if pr < 0.6: return Vector2(lerpf(-0.2, 0.34, pow((pr - 0.2) / 0.4, 0.6)), lerpf(-6.0, 18.0, pow((pr - 0.2) / 0.4, 0.6)))
			return Vector2(lerpf(0.34, 0.0, (pr - 0.6) / 0.4), lerpf(18.0, 0.0, (pr - 0.6) / 0.4))
		"wizard": return Vector2(0.26 * k - 0.1 * sin(pr * PI * 2.0), 10.0 * k)
		"monk": return Vector2((0.14 if atk_side == 0 else -0.08) * k, 6.0 * k)
		"ranger": return Vector2(0.18 * k, 12.0 * k)
		"cleric": return Vector2(0.06 * sin(pr * PI * 2.0), 2.0 * k)
	return Vector2.ZERO
# where the hand grips the weapon, in sprite pixels (from art/process_ai.py)
const PART_PIVOT := {"knight": Vector2(110.1, 70.5), "knight_front": Vector2(48.8, 63.3), "knight_back": Vector2(110.6, 71.5),
	"wizard": Vector2(65.9, 61.7), "wizard_front": Vector2(64.9, 61.8), "wizard_back": Vector2(63.5, 60.9),
	"cleric": Vector2(23.9, 39.0), "cleric_front": Vector2(20.1, 41.5), "cleric_back": Vector2(60.2, 39.0)}
# mouth position for the flute, relative to the hand
const FLUTE_LIPS := {"cleric": Vector2(23, -20), "cleric_front": Vector2(21, -15), "cleric_back": Vector2(0, -24)}
# fists: [front fist, rear fist, front shoulder, rear shoulder] and punch direction per view
const FISTS := {"": [Vector2(82, 54), Vector2(27, 55), Vector2(65, 45), Vector2(40, 45), Vector2(1, 0)],
	"_front": [Vector2(51, 54), Vector2(22, 59), Vector2(45, 45), Vector2(28, 45), Vector2(0.25, 1)],
	"_back": [Vector2(44, 75), Vector2(9, 74), Vector2(40, 45), Vector2(15, 45), Vector2(0.25, -1)]}
const BOW_AT := {"": Vector2(44, 55), "_front": Vector2(66, 66), "_back": Vector2(64, 70)}

# the body stays put; only the held weapon / hands move during an attack
static func ai_parts(ci: CanvasItem, style: String, view: String, feet: Vector2, flip: bool, col: Color, sc: float, bob: float, tilt: float, sx: float, sy: float, a: float) -> void:
	var sgn := -1.0 if flip else 1.0
	var base := Transform2D(tilt * sgn, Vector2(sx * sgn, sy), 0.0, feet + Vector2(0, bob))
	var t = tex("ai_" + style + view)
	if t == null: return
	var tw: float = t.get_width()
	var th: float = t.get_height()
	var pr: float = punch_prog
	var act := pr < 1.0
	var k := sin(pr * PI)
	var LP := func(px: float, py: float) -> Vector2: return Vector2((px - tw / 2.0) * sc, (py - th) * sc)
	var key := style + view
	match style:
		"knight", "wizard":
			var pt = tex("ai_" + key + "_part")
			if pt == null: return
			var piv: Vector2 = PART_PIVOT[key]
			var rot := 0.0
			if act:
				if style == "knight":
					var w0 := -1.6
					var w1 := 1.7
					if view == "_front":
						w0 = 1.9
						w1 = -1.5
					if pr < 0.14: rot = lerpf(0.0, w0, pr / 0.14)
					elif pr < 0.62: rot = lerpf(w0, w1, pow((pr - 0.14) / 0.48, 0.6))
					else: rot = lerpf(w1, 0.0, (pr - 0.62) / 0.38)
				else:
					rot = 0.6 * k - 0.25 * sin(pr * PI * 2.0)
			var P: Vector2 = LP.call(piv.x, piv.y)
			ci.draw_set_transform_matrix(base * Transform2D(rot, Vector2.ONE, 0.0, P))
			ci.draw_texture_rect(pt, Rect2(-tw / 2.0 * sc - P.x, -th * sc - P.y, tw * sc, th * sc), false, col)
			if style == "knight" and view == "" and act and pr > 0.14 and pr < 0.7:  # blade trail
				var tip: Vector2 = Vector2((176.0 - piv.x) * sc, (79.0 - piv.y) * sc)
				for i in 5:
					var r2 := -0.18 * float(i + 1)
					ci.draw_line(Vector2(14, 0).rotated(r2) * sc, tip.rotated(r2), Color(0.85, 0.95, 1.0, 0.35 - i * 0.06), 4.0)
			ci.draw_set_transform_matrix(Transform2D.IDENTITY)
		"monk":  # the arms of the art itself stretch out and hit
			var sh_of := {"": [Vector2(66, 50), Vector2(38, 50)], "_front": [Vector2(52, 48), Vector2(26, 48)], "_back": [Vector2(46, 48), Vector2(8, 48)]}
			var dirv: Vector2 = FISTS[view][4]
			for ai2 in 2:
				var kk2 := "A" if ai2 == 0 else "B"
				var armt = tex("ai_monk" + view + "_arm" + kk2)
				if armt == null: continue
				var hit := act and ((ai2 == 0) == (atk_side == 0))
				var ex := 0.0
				if hit: ex = ease(minf(pr / 0.35, 1.0), 0.4) * (1.0 if pr < 0.6 else 1.0 - (pr - 0.6) / 0.4)
				var shp: Vector2 = sh_of[view][ai2]
				var P2: Vector2 = LP.call(shp.x, shp.y)
				var scl := Vector2.ONE
				var shift := Vector2.ZERO
				if view == "": scl = Vector2(1.0 + 1.6 * ex, 1.0 + 0.1 * ex)
				elif view == "_front": scl = Vector2(1.0 + 0.2 * ex, 1.0 + 0.9 * ex)
				else:
					scl = Vector2(1.0, 1.0 - 0.15 * ex)
					shift = Vector2(0, -12.0 * ex * sc)
				ci.draw_set_transform_matrix(base * Transform2D(0.0, scl, 0.0, P2 + shift))
				ci.draw_texture_rect(armt, Rect2(-tw / 2.0 * sc - P2.x, -th * sc - P2.y, tw * sc, th * sc), false, col)
				if hit and pr > 0.15 and pr < 0.7:
					ci.draw_set_transform_matrix(base)
					var fpt: Vector2 = LP.call(FISTS[view][ai2].x, FISTS[view][ai2].y) + dirv * 22.0 * sc * ex
					for i in 3:
						ci.draw_line(fpt - dirv * (10.0 + i * 8.0) * sc + Vector2(dirv.y, -dirv.x) * (i - 1) * 6.0 * sc, fpt - dirv * 4.0 * sc, Color(1, 1, 1, 0.5 - i * 0.12), 3.0)
			ci.draw_set_transform_matrix(Transform2D.IDENTITY)
		"cleric":
			ci.draw_set_transform_matrix(base)
			var kk := clampf(k * 1.6, 0.0, 1.0) if act else 0.0
			var hp: Vector2 = PART_PIVOT[key]
			var hand: Vector2 = LP.call(hp.x, hp.y)
			var lips: Vector2 = hand + FLUTE_LIPS[key] * sc
			var a0 := hand + Vector2(-9, 16) * sc
			var a1 := hand + Vector2(8, -20) * sc
			var b0 := lips + Vector2(-2, 2) * sc
			var b1 := lips + Vector2(24, 9) * sc
			var p0 := a0.lerp(b0, kk)
			var p1 := a1.lerp(b1, kk)
			ci.draw_line(p0, p1, Color(0.2, 0.14, 0.05, a), 5.0 * sc)
			ci.draw_line(p0, p1, Color(0.95, 0.85, 0.5, a), 3.4 * sc)
			ci.draw_line(p0.lerp(p1, 0.12), p0.lerp(p1, 0.3), Color(1, 0.95, 0.75, a), 3.6 * sc)
			for i in 3:
				ci.draw_circle(p0.lerp(p1, 0.5 + i * 0.14), 0.9 * sc, Color(0.25, 0.15, 0.05, a))
			ci.draw_circle(p0.lerp(p1, 0.38), 3.4 * sc, Color(0.93, 0.78, 0.65, a))
			if act:
				for i in 3:
					var nph := fmod(pr * 1.2 + i * 0.33, 1.0)
					var np := p1 + Vector2(6 + nph * 24.0, -6 - nph * 22.0 + sin(nph * 9.0 + i) * 4.0) * sc
					var nc := Color(1.0, 0.95, 0.5, (1.0 - nph) * a)
					ci.draw_circle(np, 2.6 * sc, nc)
					ci.draw_line(np + Vector2(2.4, 0) * sc, np + Vector2(2.4, -9) * sc, nc, 1.6)
			ci.draw_set_transform_matrix(Transform2D.IDENTITY)
		"ranger":  # fast twin-blade slashes: crescents in the colour of the blades
			if not act: return
			ci.draw_set_transform_matrix(base)
			var mid2: Vector2 = LP.call(tw / 2.0, th * 0.62)
			var dr := Vector2(1, 0) if view == "" else (Vector2(0.2, 1) if view == "_front" else Vector2(0.2, -1))
			var ang0 := dr.angle()
			for i in 2:
				var sd := -1.0 if (i == 0) == (atk_side == 0) else 1.0
				var rr := (30.0 + i * 8.0) * sc
				var sw := lerpf(-1.0, 1.0, pr) * sd
				draw_arc_safe(ci, mid2, rr, ang0 + sw - 0.7, ang0 + sw + 0.7, Color(0.55, 1.0, 0.65, (1.0 - pr) * 0.9 * a), 3.5)
				draw_arc_safe(ci, mid2, rr - 3.0 * sc, ang0 + sw - 0.5, ang0 + sw + 0.5, Color(1, 1, 1, (1.0 - pr) * 0.7 * a), 1.5)
			ci.draw_set_transform_matrix(Transform2D.IDENTITY)

static func draw_arc_safe(ci: CanvasItem, c: Vector2, r: float, a0: float, a1: float, col: Color, w: float) -> void:
	ci.draw_arc(c, r, a0, a1, 14, col, w)

static func hero_sprite(ci: CanvasItem, p: Vector2, fx: float, style: String, pose: String, flash: bool, a: float) -> void:
	var fi := 0
	var tm := Time.get_ticks_msec() * 0.001
	if pose == "punch":
		fi = 6 if punch_prog < 0.25 else (7 if punch_prog < 0.7 else 8)
	elif pose == "kick":
		fi = 7
	elif hero_moving:
		fi = 2 + int(tm * 10.0) % 4
	else:
		fi = int(tm * 2.5) % 2
	var sc := 0.98 + 0.025 * hero_tier
	var feet := p + Vector2(0, 26)
	var flip := fx < 0.0
	var col := Color(1, 1, 1, a) if not flash else Color(3, 3, 3, a)
	var pulse := 0.5 + 0.5 * sin(tm * 4.0)
	# aura behind the hero: rank-ups and epic gear make it bigger and brighter
	var epics := 0
	var rares := 0
	for k in gear_tier:
		if gear_tier[k] == 2: epics += 1
		elif gear_tier[k] == 1: rares += 1
	var ac := elem_color(hero_elem)
	if hero_rank >= 1 or epics > 0:
		var ar := 34.0 + 10.0 * hero_rank + 3.0 * epics
		ci.draw_circle(p + Vector2(0, 8), ar, Color(ac.r, ac.g, ac.b, (0.07 + 0.03 * hero_rank + 0.015 * epics) * a))
		ci.draw_arc(p + Vector2(0, 8), ar + 2.0 * pulse, 0.0, TAU, 40, Color(ac.r, ac.g, ac.b, (0.35 + 0.15 * hero_rank) * a), 2.0)
		for k in 3 + 2 * hero_rank:
			var an := tm * (1.2 + 0.2 * k) + k * TAU / float(3 + 2 * hero_rank)
			ci.draw_circle(p + Vector2(cos(an) * (ar + 6.0), sin(an) * (ar * 0.5) + 8.0), 2.5 + hero_rank, Color(1.0, 0.95, 0.7, 0.8 * a))
	# cape sits behind the body
	if gear_tier.has("cape"): spr(ci, "gear_%s_cape_%d" % [style, gear_tier["cape"]], fi, 128, 128, 122.0, feet, sc, flip, col)
	spr(ci, "hero_" + style, fi, 128, 128, 122.0, feet, sc, flip, col)
	for sl in ["armor", "helm", "gloves", "boots"]:
		if gear_tier.has(sl): spr(ci, "gear_%s_%s_%d" % [style, sl, gear_tier[sl]], fi, 128, 128, 122.0, feet, sc, flip, col)
	# glow on rare/epic pieces
	if rares + epics > 0:
		for sl in gear_tier:
			var tr: int = gear_tier[sl]
			var gc := Color(0.6, 0.8, 1.0, 0.18 * pulse * a) if tr == 1 else Color(0.9, 0.6, 1.0, 0.32 * pulse * a)
			gc = Color(gc.r * 2.0, gc.g * 2.0, gc.b * 2.0, gc.a)
			spr(ci, "gear_%s_%s_%d" % [style, sl, tr], fi, 128, 128, 122.0, feet, sc, flip, gc)
	# epic particles
	for k in epics * 2:
		var ph := fmod(tm * 0.8 + k * 0.37, 1.0)
		ci.draw_circle(p + Vector2(sin(k * 2.3 + tm) * 18.0, 24.0 - ph * 70.0), 2.0 * (1.0 - ph) + 0.6, Color(0.85, 0.6, 1.0, (1.0 - ph) * a))


# ---- worn equipment drawn as vector pieces (icons, equipment window and the field hero) ----
static func gear_base_col(t: String) -> Color:
	match t:
		"helm", "armor", "gloves", "boots", "belt": return Color(0.72, 0.76, 0.84)
		"crown", "ring", "earring", "anklet", "bracelet": return Color(1.0, 0.82, 0.3)
		"necklace": return Color(0.9, 0.9, 1.0)
		"cape": return Color(0.7, 0.15, 0.2)
		"tabard": return Color(0.9, 0.88, 0.75)
	return Color.WHITE

static func gear_col_for(t: String, tier: int) -> Color:
	var c := gear_base_col(t)
	if tier >= 2: return c.lerp(Color(0.8, 0.4, 1.0), 0.45)
	return c.lerp(Color(0.4, 0.7, 1.0), 0.3)

const GEAR_TEX_SIZE := {"helm": 28.0, "armor": 30.0, "gloves": 26.0, "boots": 26.0, "cape": 32.0, "belt": 32.0, "ring": 14.0, "earring": 14.0,
	"necklace": 24.0, "crown": 28.0, "tabard": 24.0, "anklet": 22.0, "bracelet": 16.0}

static func gear_piece(ci: CanvasItem, t: String, c: Vector2, u: float, col: Color, a := 1.0, tier := 1) -> void:
	var gt = tex("gear_" + t)
	if gt != null:
		var sz: float = float(GEAR_TEX_SIZE.get(t, 24.0)) * u
		var tint := Color(1.0, 1.0, 1.0, a) if tier <= 1 else Color(1.0, 0.82, 1.0, a)
		if tier == 0: tint = Color(0.45, 0.45, 0.5, a)
		var yo: float = -sz * 0.05
		ci.draw_texture_rect(gt, Rect2(c.x - sz * 0.5, c.y - sz * 0.5 + yo, sz, sz), false, tint)
		return
	var dk := col.darkened(0.45)
	dk.a = a
	col.a = a
	var hi := col.lightened(0.5)
	match t:
		"helm":
			ci.draw_arc(c + Vector2(0, 2) * u, 12.0 * u, PI, TAU, 14, col, 6.0 * u)
			ci.draw_line(c + Vector2(-12, 3) * u, c + Vector2(12, 3) * u, dk, 3.0 * u)
			ci.draw_line(c + Vector2(0, -10) * u, c + Vector2(0, -16) * u, hi, 3.0 * u)
		"armor":
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-13, -10) * u, c + Vector2(13, -10) * u, c + Vector2(10, 12) * u, c + Vector2(-10, 12) * u]), col)
			ci.draw_polyline(PackedVector2Array([c + Vector2(-13, -10) * u, c + Vector2(13, -10) * u, c + Vector2(10, 12) * u, c + Vector2(-10, 12) * u, c + Vector2(-13, -10) * u]), dk, 2.0 * u)
			ci.draw_line(c + Vector2(0, -10) * u, c + Vector2(0, 12) * u, hi, 2.0 * u)
		"gloves":
			for sx in [-1.0, 1.0]:
				ci.draw_circle(c + Vector2(sx * 8, 2) * u, 6.0 * u, col)
				ci.draw_rect(Rect2(c + Vector2(sx * 8 - 4, -8) * u, Vector2(8, 6) * u), dk)
		"boots":
			for sx in [-1.0, 1.0]:
				ci.draw_rect(Rect2(c + Vector2(sx * 8 - 4, -9) * u, Vector2(8, 12) * u), col)
				ci.draw_rect(Rect2(c + Vector2(sx * 8 - (6 if sx < 0 else 3), 2) * u, Vector2(9, 5) * u), dk)
		"cape":
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-8, -12) * u, c + Vector2(8, -12) * u, c + Vector2(15, 14) * u, c + Vector2(-15, 14) * u]), col)
			ci.draw_line(c + Vector2(-8, -12) * u, c + Vector2(8, -12) * u, hi, 3.0 * u)
		"belt":
			ci.draw_rect(Rect2(c + Vector2(-15, -3) * u, Vector2(30, 6) * u), dk)
			ci.draw_rect(Rect2(c + Vector2(-4, -5) * u, Vector2(8, 10) * u), Color(1.0, 0.85, 0.3, a))
		"ring":
			ci.draw_arc(c + Vector2(0, 3) * u, 8.0 * u, 0.0, TAU, 16, col, 3.0 * u)
			ci.draw_circle(c + Vector2(0, -6) * u, 4.0 * u, hi)
		"earring":
			ci.draw_arc(c + Vector2(0, -6) * u, 4.0 * u, 0.0, TAU, 10, col, 2.0 * u)
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(0, -1) * u, c + Vector2(5, 7) * u, c + Vector2(0, 15) * u, c + Vector2(-5, 7) * u]), Color(1.0, 0.35, 0.45, a))
		"necklace":
			ci.draw_arc(c + Vector2(0, -8) * u, 13.0 * u, 0.4, PI - 0.4, 14, col, 2.5 * u)
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(0, 6) * u, c + Vector2(5, 11) * u, c + Vector2(0, 16) * u, c + Vector2(-5, 11) * u]), Color(0.4, 0.85, 1.0, a))
		"crown":
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-13, 8) * u, c + Vector2(-13, -8) * u, c + Vector2(-6, 0) * u, c + Vector2(0, -12) * u, c + Vector2(6, 0) * u, c + Vector2(13, -8) * u, c + Vector2(13, 8) * u]), col)
			ci.draw_circle(c + Vector2(0, 1) * u, 3.0 * u, Color(1.0, 0.3, 0.4, a))
		"tabard":
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-7, -14) * u, c + Vector2(7, -14) * u, c + Vector2(7, 14) * u, c + Vector2(0, 9) * u, c + Vector2(-7, 14) * u]), col)
			ci.draw_line(c + Vector2(0, -14) * u, c + Vector2(0, 10) * u, hi, 2.0 * u)
		"anklet":
			ci.draw_arc(c, 10.0 * u, PI * 0.1, PI * 0.9, 12, col, 3.0 * u)
			ci.draw_circle(c + Vector2(0, 10) * u, 3.0 * u, hi)
		"bracelet":
			ci.draw_arc(c, 10.0 * u, 0.0, TAU, 16, col, 4.0 * u)
			ci.draw_circle(c + Vector2(0, -10) * u, 3.0 * u, hi)

# worn pieces on a hero: feet = bottom centre, h = sprite height in pixels, view = "" (side), "_front" or "_back"
# where the body parts sit on each pixel hero, as fractions of the sprite height measured from the feet:
# [head centre y, head width, foot x offset, foot width, torso centre y, torso width]
const GEAR_ANCHOR := {
	"monk": [0.70, 0.23, 0.12, 0.13, 0.50, 0.30],
	"knight": [0.757, 0.19, 0.13, 0.14, 0.44, 0.34],
	"ranger": [0.72, 0.19, 0.12, 0.13, 0.47, 0.30],
	"cleric": [0.755, 0.18, 0.05, 0.10, 0.48, 0.26],
	"wizard": [0.58, 0.15, 0.06, 0.10, 0.40, 0.26],
	"bowman": [0.70, 0.17, 0.12, 0.13, 0.47, 0.28],
}
static var gear_job := "knight"

static func gear_w(ci: CanvasItem, t: String, c: Vector2, w: float, a: float, tier: int) -> void:
	# draw a gear icon so that it is w pixels wide, centred on c
	var sz: float = float(GEAR_TEX_SIZE.get(t, 24.0))
	gear_piece(ci, t, c, w / sz, gear_col_for(t, tier), a, tier)

static func gear_overlay_t(ci: CanvasItem, feet: Vector2, h: float, flip: bool, a: float, view: String, behind: bool, tilt: float, sx: float, sy: float) -> void:
	# worn gear follows the body: same lean / squash as the sprite it is worn on
	if gear_tier.is_empty(): return
	var sgn := -1.0 if flip else 1.0
	ci.draw_set_transform(feet, tilt * sgn, Vector2(sx, sy))
	gear_overlay(ci, Vector2.ZERO, h, flip, a, view, behind)
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

static func gear_overlay(ci: CanvasItem, feet: Vector2, h: float, flip: bool, a: float, view: String, behind: bool) -> void:
	if gear_tier.is_empty(): return
	var an: Array = GEAR_ANCHOR.get(gear_job, GEAR_ANCHOR["knight"])
	var H: float = h * (100.0 / 128.0) if false else h
	var sgn := -1.0 if flip else 1.0
	var front: bool = view != "_back"
	var wx := 1.0 if view != "" else 0.5
	var hy: float = feet.y - H * an[0]
	var hw: float = H * an[1]
	var hx: float = feet.x + (0.0 if view != "" else sgn * H * 0.02)
	var ty: float = feet.y - H * an[4]
	var tw: float = H * an[5]
	if behind:
		if gear_tier.has("cape"): gear_w(ci, "cape", Vector2(feet.x - (sgn * H * 0.06 if view == "" else 0.0), ty), H * 0.62, 0.9 * a, int(gear_tier["cape"]))
		return
	var T := func(k: String) -> int: return int(gear_tier.get(k, 0))
	if gear_tier.has("boots"):
		for sd in [-1.0, 1.0]:
			gear_w(ci, "boots", Vector2(feet.x + sd * H * an[2] * wx, feet.y - H * 0.05), H * an[3], a, T.call("boots"))
	if gear_tier.has("anklet"):
		for sd in [-1.0, 1.0]:
			gear_w(ci, "anklet", Vector2(feet.x + sd * H * an[2] * wx, feet.y - H * 0.12), H * an[3] * 0.7, a, T.call("anklet"))
	if gear_tier.has("armor"): gear_w(ci, "armor", Vector2(feet.x, ty), tw * 1.25, a, T.call("armor"))
	if gear_tier.has("tabard"): gear_w(ci, "tabard", Vector2(feet.x, ty + H * 0.1), tw * 0.8, a, T.call("tabard"))
	if gear_tier.has("belt"): gear_w(ci, "belt", Vector2(feet.x, ty + H * 0.12), tw * 0.95, a, T.call("belt"))
	if gear_tier.has("gloves"):
		for sd in [-1.0, 1.0]:
			gear_w(ci, "gloves", Vector2(feet.x + sd * (tw * 0.62 + H * 0.03) * wx, ty + H * 0.06), H * 0.11, a, T.call("gloves"))
	if gear_tier.has("bracelet"):
		for sd in [-1.0, 1.0]:
			gear_w(ci, "bracelet", Vector2(feet.x + sd * (tw * 0.6) * wx, ty + H * 0.02), H * 0.07, a, T.call("bracelet"))
	if front:
		if gear_tier.has("necklace"): gear_w(ci, "necklace", Vector2(feet.x, hy + hw * 0.7), hw * 0.85, a, T.call("necklace"))
		if not gear_tier.has("helm"):
			if gear_tier.has("earring"): gear_w(ci, "earring", Vector2(hx - hw * 0.5, hy + hw * 0.15), hw * 0.22, a, T.call("earring"))
			if gear_tier.has("earring2"): gear_w(ci, "earring", Vector2(hx + hw * 0.5, hy + hw * 0.15), hw * 0.22, a, T.call("earring2"))
		if gear_tier.has("ring"): gear_w(ci, "ring", Vector2(feet.x - (tw * 0.62 + H * 0.03) * wx, ty + H * 0.1), H * 0.05, a, T.call("ring"))
		if gear_tier.has("ring2"): gear_w(ci, "ring", Vector2(feet.x + (tw * 0.62 + H * 0.03) * wx, ty + H * 0.1), H * 0.05, a, T.call("ring2"))
	# helmet covers the whole head; the crown sits on top of whatever is on the head
	var top: float = hy - hw * 0.5
	if gear_tier.has("helm"):
		gear_w(ci, "helm", Vector2(hx, hy - hw * 0.05), hw * 1.45, a, T.call("helm"))
		top = hy - hw * 0.75
	if gear_tier.has("crown"): gear_w(ci, "crown", Vector2(hx, top - hw * 0.05), hw * 0.95, a, T.call("crown"))

static func px_attack_fx(ci: CanvasItem, style: String, feet: Vector2, sgn: float, a: float) -> void:
	var pr: float = punch_prog
	var k := sin(pr * PI)
	var d := Vector2(sgn, clampf(face_vy, -1.0, 1.0) * 0.8).normalized()
	var perp := Vector2(-d.y, d.x)
	var hand := feet + Vector2(sgn * 10.0, -44.0)
	match style:
		"monk":
			# real fists: a skin-coloured fist with a smear trail shoots out, a half-ring shockwave bursts on impact, flame is only a glow
			var skin_c := Color(0.96, 0.78, 0.62)
			for fi in 2:
				var side: float = (1.0 if fi == 0 else -1.0)
				var lead: bool = (fi == atk_side % 2)
				var reach: float = (14.0 + 52.0 * k) if lead else (8.0 + 20.0 * k)
				var fp: Vector2 = hand + d * reach + perp * side * 11.0
				for ti in 4:
					ci.draw_circle(fp - d * ti * 8.0, 9.0 - ti * 1.6, Color(skin_c.r, skin_c.g, skin_c.b, (0.42 - ti * 0.1) * a))
				ci.draw_circle(fp, 15.0, Color(1.0, 0.5, 0.12, 0.22 * a))
				ci.draw_circle(fp, 9.5, Color(0.2, 0.1, 0.08, a))
				ci.draw_circle(fp, 8.0, Color(skin_c.r, skin_c.g, skin_c.b, a))
				ci.draw_line(fp + perp * 5.0 + d * 3.0, fp - perp * 5.0 + d * 3.0, Color(0.62, 0.4, 0.3, a), 1.5)
				if lead and pr > 0.35 and pr < 0.85:
					var sw: float = (pr - 0.35) / 0.5
					var ctr: Vector2 = fp + d * 10.0
					ci.draw_arc(ctr, 12.0 + 22.0 * sw, d.angle() - 1.1, d.angle() + 1.1, 14, Color(1.0, 0.8 - 0.4 * sw, 0.3, (1.0 - sw) * a), 3.5)
					ci.draw_arc(ctr, 6.0 + 14.0 * sw, d.angle() - 0.9, d.angle() + 0.9, 12, Color(1, 1, 1, (1.0 - sw) * 0.9 * a), 2.0)
		"knight":
			# the whole blade winds back, cuts across to the far side of the body, then comes home
			var th: float = weapon_swing(pr, -1.7, 2.0)
			var ang: float = d.angle() + th * sgn
			var w_len := 60.0
			var tip: Vector2 = hand + Vector2.from_angle(ang) * w_len
			for ti in 6:
				var tp: float = weapon_swing(maxf(pr - 0.03 * float(ti + 1), 0.0), -1.7, 2.0)
				var ta: float = d.angle() + tp * sgn
				ci.draw_line(hand + Vector2.from_angle(ta) * 18.0, hand + Vector2.from_angle(ta) * w_len, Color(1.0, 0.6, 0.2, (0.32 - ti * 0.05) * a), 6.0)
			ci.draw_line(hand - Vector2.from_angle(ang) * 8.0, hand + Vector2.from_angle(ang) * 14.0, Color(0.35, 0.22, 0.1, a), 5.0)
			ci.draw_line(hand + Vector2.from_angle(ang) * 14.0, tip, Color(0.75, 0.85, 1.0, a), 6.0)
			ci.draw_line(hand + Vector2.from_angle(ang) * 14.0, tip, Color(1, 1, 1, a), 2.5)
			ci.draw_line(hand + Vector2.from_angle(ang) * 14.0 + Vector2.from_angle(ang + PI / 2.0) * 7.0, hand + Vector2.from_angle(ang) * 14.0 - Vector2.from_angle(ang + PI / 2.0) * 7.0, Color(0.9, 0.75, 0.3, a), 4.0)
		"ranger":
			for si in 2:
				var ang := d.angle() + (-0.9 + si * 1.8) * sgn
				var from := hand + Vector2.from_angle(ang) * 10.0
				ci.draw_line(from, from + Vector2.from_angle(ang + 0.4 * sgn) * (46.0 * k + 8.0), Color(0.4, 1.0, 0.4, 0.9 * a), 6.0)
				ci.draw_line(from, from + Vector2.from_angle(ang + 0.4 * sgn) * (46.0 * k + 8.0), Color(1, 1, 0.9, a), 2.0)
		"cleric":
			for ni in 3:
				var np := hand + d * (18.0 + ni * 16.0 + 30.0 * pr) + Vector2(0, -10.0 - ni * 6.0 - pr * 14.0)
				ci.draw_circle(np, 4.0, Color(1.0, 0.95, 0.5, (1.0 - pr) * a))
				ci.draw_line(np + Vector2(3.5, 0), np + Vector2(3.5, -11), Color(1.0, 0.95, 0.5, (1.0 - pr) * a), 2.0)
		"wizard":
			# the staff is thrust far across the body and drawn back; the orb flares at the end of the stroke
			var th2: float = weapon_swing(pr, -1.0, 1.6)
			var ang2: float = d.angle() + th2 * sgn
			var tip2: Vector2 = hand + Vector2.from_angle(ang2) * 50.0
			for ti in 5:
				var tp2: float = weapon_swing(maxf(pr - 0.035 * float(ti + 1), 0.0), -1.0, 1.6)
				ci.draw_circle(hand + Vector2.from_angle(d.angle() + tp2 * sgn) * 50.0, 9.0 - ti, Color(0.5, 0.75, 1.0, (0.35 - ti * 0.06) * a))
			ci.draw_line(hand - Vector2.from_angle(ang2) * 14.0, tip2, Color(0.4, 0.27, 0.15, a), 5.0)
			ci.draw_circle(tip2, 8.0 + 8.0 * k, Color(0.5, 0.75, 1.0, 0.45 * a))
			ci.draw_circle(tip2, 5.0, Color(1, 1, 1, 0.95 * a))
		"bowman":
			# both hands work: the front hand holds the bow, the rear hand nocks, draws and releases the string
			var grip := hand + d * 16.0
			var pull: float = clampf(pr / 0.55, 0.0, 1.0) if pr < 0.55 else 0.0
			var tipb: Vector2 = grip + perp * 24.0
			var botb: Vector2 = grip - perp * 24.0
			var nock: Vector2 = grip - d * (3.0 + 20.0 * pull)
			var skin := Color(0.95, 0.78, 0.62, a)
			ci.draw_arc(grip - d * 6.0, 26.0, d.angle() - 1.2, d.angle() + 1.2, 16, Color(0.45, 0.28, 0.12, a), 4.0)
			ci.draw_line(tipb, nock, Color(1, 1, 0.9, 0.9 * a), 1.5)
			ci.draw_line(botb, nock, Color(1, 1, 0.9, 0.9 * a), 1.5)
			var sh_rear: Vector2 = feet + Vector2(-sgn * 4.0, -50.0)
			var sh_front: Vector2 = feet + Vector2(sgn * 8.0, -48.0)
			ci.draw_line(sh_rear, nock, Color(0.3, 0.55, 0.4, a), 5.0)
			ci.draw_line(sh_front, grip, Color(0.3, 0.55, 0.4, a), 5.0)
			ci.draw_circle(nock, 4.0, skin)
			ci.draw_circle(grip, 4.0, skin)
			if pr < 0.55:
				ci.draw_line(nock, grip + d * 28.0, Color(0.85, 0.75, 0.5, a), 2.0)
				ci.draw_colored_polygon(PackedVector2Array([grip + d * 28.0, grip + d * 21.0 + perp * 3.0, grip + d * 21.0 - perp * 3.0]), Color(0.9, 0.95, 1.0, a))
			else:
				ci.draw_circle(grip + d * 8.0, 10.0 * (1.0 - (pr - 0.55) / 0.45), Color(0.5, 1.0, 0.9, 0.4 * a))

# 0 -> wind back to `back`, cut through to `across` (the far side of the body), then return home
static func weapon_swing(pr: float, back: float, across: float) -> float:
	if pr < 0.2: return lerpf(0.0, back, pr / 0.2)
	if pr < 0.55: return lerpf(back, across, pow((pr - 0.2) / 0.35, 0.55))
	return lerpf(across, 0.0, ease((pr - 0.55) / 0.45, 0.6))

static func L(s: String) -> String:
	if lang != "ko": return s
	return KO.D.get(s, s)
static var crit_chance := 0.05
static var last_crit := false
static var face_vy := 0.0
static var player_pos := Vector2.ZERO
static var player_visible := false
const ELEMS := ["fire", "water", "wind", "earth"]
const BEATS := {"fire": "wind", "wind": "earth", "earth": "water", "water": "fire"}

static var mastery := {"fire": 0, "water": 0, "wind": 0, "earth": 0}
static var res_wave := 1

static func elem_affinity(el: String) -> float:
	# monsters grow resistant to elements you have not trained; your own element and the Prism Necklace ignore this
	if necklace or el == hero_elem: return 1.0
	var need: float = float(res_wave) * 0.4 - 3.0
	if need <= 0.0: return 1.0
	return clampf(0.35 + 0.65 * float(mastery.get(el, 0)) / need, 0.35, 1.3)

static func elem_mult(el: String) -> float:
	if necklace: return 1.5
	var base := 1.0
	if BEATS.get(hero_elem, "") == el: base = 1.5
	elif BEATS.get(el, "") == hero_elem: base = 0.7
	return base * elem_affinity(el)

static func elem_color(el: String) -> Color:
	match el:
		"fire": return Color(1.0, 0.4, 0.15)
		"water": return Color(0.3, 0.6, 1.0)
		"wind": return Color(0.6, 1.0, 0.7)
	return Color(0.75, 0.6, 0.35)

static func synth_music(boss: bool) -> AudioStreamWAV:
	var rate := 11025
	var bpm := 158.0 if boss else 132.0
	var beat := 60.0 / bpm
	var bars: Array = [[40, true], [36, false], [38, false], [35, false], [40, true], [36, false], [35, false], [40, true]] if boss else [[45, true], [41, false], [48, false], [43, false], [45, true], [41, false], [43, false], [40, false]]
	var key := 52 if boss else 57
	var scale := [0, 3, 5, 7, 10, 12, 15, 17]
	var hook: Array = [5, -1, 5, 6, 5, 3, -1, 3, 4, -1, 4, 5, 4, 3, 1, -1]
	if boss: hook = [4, 4, -1, 5, 4, 2, -1, 4, 3, 3, -1, 4, 3, 1, 2, -1]
	var n := int(rate * beat * 32.0)
	var data := PackedByteArray()
	data.resize(n * 2)
	for i in n:
		var t := float(i) / rate
		var b := t / beat
		var bar := int(b / 4.0) % 8
		var root: int = bars[bar][0]
		var third: int = 3 if bars[bar][1] else 4
		var tb := fmod(b, 4.0)
		var bt := fmod(b, 1.0) * beat
		var duck := 1.0 - 0.75 * exp(-bt * 9.0)
		var v := 0.0
		# pad (ducked)
		var penv := clampf(tb * 6.0, 0.0, 1.0)
		v += (sin(TAU * 440.0 * pow(2.0, (root + 12 - 69) / 12.0) * t) + sin(TAU * 440.0 * pow(2.0, (root + 12 + third - 69) / 12.0) * t) + sin(TAU * 440.0 * pow(2.0, (root + 19 - 69) / 12.0) * t)) * 0.04 * penv * duck
		# off-beat driving bass (16th pulse), ducked by the kick
		var e16 := fmod(b * 4.0, 1.0)
		var s16 := int(b * 4.0) % 16
		var bn := root
		if s16 % 8 == 6: bn = root + 7
		if s16 % 4 == 3: bn = root + 12
		var bph := TAU * 440.0 * pow(2.0, (bn - 12 - 69) / 12.0) * t
		var bamp := 0.0 if s16 % 4 == 0 else 1.0
		v += (sin(bph) + 0.4 * sin(bph * 2.0) + 0.3 * sign(sin(bph))) * 0.2 * bamp * exp(-e16 * 2.2) * duck
		# heartbeat kick: strong thump on every beat, plus a soft double-hit
		v += sin(TAU * (45.0 + 110.0 * exp(-bt * 45.0)) * bt) * exp(-bt * 11.0) * 0.95
		var bt2 := fmod(b + 0.75, 1.0) * beat
		v += sin(TAU * (42.0 + 60.0 * exp(-bt2 * 40.0)) * bt2) * exp(-bt2 * 16.0) * 0.4
		# clap on 2 and 4
		var sb := fmod(b - 1.0, 2.0)
		if sb >= 0.0 and sb < 0.5:
			var st := sb * beat
			v += (randf_range(-1.0, 1.0) * exp(-st * 28.0) * 0.3 + sin(TAU * 210.0 * st) * exp(-st * 28.0) * 0.18) * (1.0 if int(b / 2.0) % 2 == 0 or true else 0.0)
		# 16th hats with accent on off-beats
		var ht := fmod(b * 4.0, 1.0) * beat * 0.25
		v += randf_range(-1.0, 1.0) * exp(-ht * 110.0) * (0.12 if s16 % 2 == 1 else 0.06)
		# catchy hook lead (repeats every 2 bars), echo a dotted-eighth later
		var step := int(b * 2.0) % 16
		var hi: int = hook[step]
		if hi >= 0 and bar >= 1:
			var mt := fmod(b * 2.0, 1.0) * beat * 0.5
			var oct := 12 if bar >= 4 else 0
			var mf := 440.0 * pow(2.0, (key + 12 + oct + scale[hi] - 69) / 12.0)
			var mp := TAU * mf * t
			v += (sin(mp) + 0.5 * sin(mp * 2.0) + 0.2 * sign(sin(mp))) * 0.12 * exp(-mt * 5.0) * (0.6 + 0.4 * duck)
		data.encode_s16(i * 2, int(clampf(v * 0.85, -1.0, 1.0) * 30000.0))
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = rate
	w.data = data
	w.loop_mode = AudioStreamWAV.LOOP_FORWARD
	w.loop_begin = 0
	w.loop_end = n
	return w

static var hs_until_ms := 0
static var hs_next_ms := 0

static func hitstop(tree: SceneTree, seconds: float, ultimate := false) -> void:
	if tree == null or (skill_t>0.0 and not ultimate): return
	var now := Time.get_ticks_msec()
	if not ultimate and now < hs_next_ms: return  # at most one freeze every ~0.25 s, a crowd of hits must not feel like lag
	hs_next_ms = now + int(seconds * 1000.0) + 150
	hs_until_ms = maxi(hs_until_ms, now + int(minf(seconds, 0.12) * 1000.0))
	Engine.time_scale = 0.05
	await tree.create_timer(minf(seconds, 0.12), true, false, true).timeout
	hitstop_watchdog()

# restores normal speed once the freeze window is over (also called every frame from main, so a lost timer can never leave the game crawling)
static func hitstop_watchdog() -> void:
	if Time.get_ticks_msec() >= hs_until_ms and not is_equal_approx(Engine.time_scale, base_speed):
		Engine.time_scale = base_speed

static func fmt(n: int) -> String:
	var a := absf(float(n))
	if a < 100000.0: return str(n)
	var units := ["K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"]
	var i := -1
	while a >= 1000.0 and i < units.size() - 1:
		a /= 1000.0
		i += 1
	return ("%.2f" % a).rstrip("0").rstrip(".") + units[i] if n >= 0 else "-" + ("%.2f" % a).rstrip("0").rstrip(".") + units[i]

# Pool belongs to the scene. Clearing the scene also frees idle labels.
const NUMBER_LIMIT := 48
class NumberPool extends Node2D:
	var spare: Array[Label] = []
	var created := 0

	func acquire() -> Label:
		if not spare.is_empty():
			var recycled: Label = spare.pop_back()
			recycled.modulate = Color.WHITE
			recycled.show()
			return recycled
		if created>=NUMBER_LIMIT: return null
		var label := Label.new()
		label.mouse_filter = Control.MOUSE_FILTER_IGNORE
		label.add_theme_color_override("font_outline_color",Color.BLACK)
		label.add_theme_constant_override("outline_size",4)
		label.pivot_offset = Vector2(20,20)
		label.z_index = 100
		add_child(label)
		created += 1
		return label

	func release(label: Label) -> void:
		label.hide()
		spare.append(label)

static func damage_number(parent: Node, pos: Vector2, amount: int, crit := false) -> void:
	var pool := parent.get_node_or_null("DamageNumbers") as NumberPool
	if pool == null:
		pool = NumberPool.new()
		pool.name = "DamageNumbers"
		parent.add_child(pool)
	var l := pool.acquire()
	if l == null: return
	amount = int(amount * last_mult)
	crit = crit or last_crit
	l.text = fmt(amount) + ("!" if last_crit else "")
	l.position = pos + Vector2(-10, -30)
	var fs := int(clampf(13.0 + sqrt(float(amount)) * 0.3, 13.0, 22.0)) + (4 if crit else 0)
	l.add_theme_font_size_override("font_size", fs)
	var big_t := clampf(float(amount) / 400.0, 0.0, 1.0)
	var ncol := Color.WHITE.lerp(Color(1.0,0.55,0.15),big_t)
	l.add_theme_color_override("font_color",Color(1,0.9,0.2) if crit else ncol)
	l.scale = Vector2.ONE * (1.25 if crit else 1.1)
	var tween := l.create_tween().set_parallel(true).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tween.tween_property(l,"scale",Vector2.ONE,0.18)
	tween.tween_property(l,"position:y",l.position.y-40,0.5)
	tween.tween_property(l,"modulate:a",0.0,0.5).set_delay(0.2)
	tween.chain().tween_callback(pool.release.bind(l))

static var sp_live := 0

static func sparks(parent: Node, pos: Vector2, dir: Vector2, big := false, col := Color(1.0, 0.9, 0.5)) -> void:
	if sp_live > (30 if not big else 45): return
	sp_live += 1
	var p := CPUParticles2D.new()
	p.position = pos
	p.emitting = true
	p.one_shot = true
	p.explosiveness = 1.0
	p.amount = int((14 if big else 6) * (0.6 + 0.9 * power))
	p.lifetime = 0.35
	p.direction = dir
	p.spread = 50.0
	p.initial_velocity_min = 140.0
	p.initial_velocity_max = 320.0
	p.scale_amount_min = 3.0
	p.scale_amount_max = 6.0
	p.color = col
	p.z_index = 90
	parent.add_child(p)
	var tr: SceneTree = parent.get_tree() if parent.is_inside_tree() else null
	p.tree_exited.connect(func(): sp_live -= 1)
	if tr: tr.create_timer(0.6).timeout.connect(p.queue_free)
	else: sp_live -= 1

# ---- classic-style pixel humanoid (placeholder art) ----
static func draw_person(ci: CanvasItem, p: Vector2, fx: float, robe: Color, skin: Color, hair: Color, flash := false, pose := "", a := 1.0) -> void:
	var r := Color.WHITE if flash else robe
	var s := Color.WHITE if flash else skin
	var h := Color.WHITE if flash else hair
	var dark := r.darkened(0.35)
	r.a = a; s.a = a; h.a = a; dark.a = a
	ci.draw_rect(Rect2(p.x - 12, p.y + 14, 24, 5), Color(0, 0, 0, 0.35 * a))  # shadow
	ci.draw_rect(Rect2(p.x - 8, p.y + 4, 6, 13), dark)
	if pose != "kick": ci.draw_rect(Rect2(p.x + 2, p.y + 4, 6, 13), dark)
	ci.draw_rect(Rect2(p.x - 10, p.y - 12, 20, 18), r)
	ci.draw_rect(Rect2(p.x - 10, p.y + 2, 20, 3), dark)
	ci.draw_rect(Rect2(p.x - 14, p.y - 10, 5, 14), r)
	ci.draw_rect(Rect2(p.x + 9, p.y - 10, 5, 14), r)
	ci.draw_rect(Rect2(p.x - 7, p.y - 26, 14, 14), s)
	ci.draw_rect(Rect2(p.x - 7, p.y - 26, 14, 5), h)
	ci.draw_rect(Rect2(p.x + fx * 2 - 4, p.y - 20, 2, 2), Color(0, 0, 0, a))
	ci.draw_rect(Rect2(p.x + fx * 2 + 2, p.y - 20, 2, 2), Color(0, 0, 0, a))
	if pose == "kick":
		ci.draw_line(p + Vector2(0, 8), p + Vector2(fx * 38, -2), dark, 9)
		ci.draw_circle(p + Vector2(fx * 40, -3), 7, s)
	elif pose == "punch":
		# straight punch: extended arm + fist
		ci.draw_line(p + Vector2(fx * 6, -8), p + Vector2(fx * 24, -8), r, 8)
		ci.draw_circle(p + Vector2(fx * 28, -8), 7, s)

# ---- procedural sounds (no audio files needed) ----
static func synth(kind: String) -> AudioStreamWAV:
	var rate := 22050
	var dur := 0.3
	match kind:
		"boom": dur = 0.8
		"whistle": dur = 0.45
		"hit": dur = 0.12
		"whoosh": dur = 0.25
		"thump": dur = 0.3
		"curse": dur = 0.7
		"note": dur = 0.3
		"crack": dur = 0.25
		"rise": dur = 0.4
		"punch": dur = 0.18
		"slash": dur = 0.2
		"crasher": dur = 0.7
		"assassin": dur = 0.5
		"warcry": dur = 0.6
		"vanish": dur = 0.35
		"stab": dur = 0.14
		"fireball": dur = 0.5
		"harp": dur = 0.5
		"clang": dur = 0.3
		"thwip": dur = 0.16
		"chime": dur = 0.5
		"zap": dur = 0.2
		"bassboom": dur = 0.9
		"crunch": dur = 0.22
		"bignum": dur = 0.8
		"heavy": dur = 0.45
		"roar_monk": dur = 1.3
		"roar_knight": dur = 1.2
		"roar_ranger": dur = 1.4
		"roar_cleric": dur = 1.5
		"roar_wizard": dur = 1.4
	var n := int(rate * dur)
	var data := PackedByteArray()
	data.resize(n * 2)
	var ph := 0.0
	var y := 0.0
	for i in n:
		var t := float(i) / rate
		var k := t / dur
		var v := 0.0
		match kind:
			"boom":
				y = y * 0.9 + randf_range(-1, 1) * 0.1
				ph += TAU * (90.0 - 60.0 * k) / rate
				v = (y * 3.0 + sin(ph) * 0.9) * exp(-t * 5.0)
			"whistle":
				ph += TAU * (1500.0 - 1200.0 * k) / rate
				v = sin(ph) * 0.3 * k
			"hit":
				ph += TAU * (200.0 - 140.0 * k) / rate
				v = randf_range(-1, 1) * exp(-t * 45.0) * 0.7 + sin(ph) * exp(-t * 25.0)
			"crack":
				ph += TAU * (260.0 - 200.0 * k) / rate
				y = y * 0.6 + randf_range(-1, 1) * 0.4
				v = (y * exp(-t * 55.0) * 1.2 + sin(ph) * exp(-t * 14.0) * 0.9)
			"rise":
				ph += TAU * (180.0 + 900.0 * k * k) / rate
				y = y * 0.7 + randf_range(-1, 1) * 0.3
				v = (sin(ph) * 0.35 + y * 0.5) * sin(PI * minf(k * 1.3, 1.0)) * (1.0 - k * 0.5)
			"whoosh":
				y = y * 0.8 + randf_range(-1, 1) * 0.2
				v = y * 2.5 * sin(PI * k)
			"note":
				ph += TAU * (660.0 if k < 0.5 else 880.0) / rate
				v = (sin(ph) * 0.5 + sin(ph * 2.0) * 0.15) * exp(-t * 9.0)
			"curse":
				ph += TAU * (110.0 + 18.0 * sin(t * 40.0)) / rate
				y = y * 0.95 + randf_range(-1, 1) * 0.05
				v = (sin(ph) * 0.6 + y) * sin(PI * k) * 0.9
			"punch":
				ph += TAU * (120.0 - 80.0 * k) / rate
				v = sin(ph) * exp(-t * 20.0) * 1.1 + randf_range(-0.4, 0.4) * exp(-t * 90.0)
			"slash":
				ph += TAU * (4200.0 - 2400.0 * k) / rate
				y = y * 0.15 + randf_range(-1, 1) * 0.85
				var seg := fmod(k * 2.0, 1.0)
				v = (y * 0.55 + sin(ph) * 0.35) * sin(PI * seg) * exp(-k * 2.0)
			"crasher":
				ph += TAU * (70.0 - 40.0 * k) / rate
				y = y * 0.5 + randf_range(-1, 1) * 0.5
				v = sin(ph) * exp(-t * 6.0) * 1.1 + y * exp(-t * 30.0) * 1.0 + sin(TAU * 1400.0 * t) * exp(-t * 9.0) * 0.3
			"assassin":
				ph += TAU * (2600.0 - 2200.0 * k) / rate
				y = y * 0.4 + randf_range(-1, 1) * 0.6
				var gate := 1.0 if k < 0.35 else 0.0
				v = (sin(ph) * 0.3 + y * 0.3) * gate * exp(-t * 5.0) + sin(TAU * 55.0 * t) * exp(-maxf(t - 0.17, 0.0) * 12.0) * (0.0 if k < 0.34 else 1.1)
			"warcry":
				ph += TAU * (95.0 + 25.0 * sin(t * 30.0)) / rate
				y = y * 0.7 + randf_range(-1, 1) * 0.3
				v = (sin(ph) * 0.6 + sin(ph * 2.0) * 0.3 + y * 0.4) * sin(PI * minf(k * 1.2, 1.0)) * (1.0 - k * 0.4)
			"roar_monk":
				# deep tiger roar: low chesty growl with rough noise
				var f1: float = 62.0 + 70.0 * sin(PI * minf(k * 1.4, 1.0)) - 25.0 * k
				ph += TAU * f1 / rate
				y = y * 0.75 + randf_range(-1, 1) * 0.25
				v = (sin(ph) * 0.5 + sin(ph * 2.0) * 0.35 * sign(sin(t * 38.0)) + sin(ph * 3.0) * 0.2 + y * 0.55) * sin(PI * minf(k * 1.1, 1.0)) * (1.0 - k * 0.5)
			"roar_knight":
				# battle bellow: rising then falling mid roar with a metallic edge
				var f2: float = 105.0 + 90.0 * sin(PI * k * 0.9) + 8.0 * sin(t * 40.0)
				ph += TAU * f2 / rate
				y = y * 0.6 + randf_range(-1, 1) * 0.4
				v = (sign(sin(ph)) * 0.25 + sin(ph) * 0.4 + sin(ph * 2.0) * 0.3 + y * 0.35) * sin(PI * minf(k * 1.25, 1.0)) * (1.0 - k * 0.35)
			"roar_ranger":
				# predator howl: rising shriek with vibrato and a hissing tail
				var f3: float = 280.0 + 520.0 * pow(k, 0.7) + 25.0 * sin(t * 34.0)
				ph += TAU * f3 / rate
				y = y * 0.8 + randf_range(-1, 1) * 0.2
				v = (sin(ph) * 0.45 + sin(ph * 1.5) * 0.2 + y * (0.25 + 0.5 * k)) * sin(PI * minf(k * 1.5, 1.0)) * (1.0 - 0.5 * k)
			"roar_cleric":
				# wailing holy cry: layered voices with slow vibrato
				var f4: float = 380.0 + 140.0 * sin(PI * k) + 18.0 * sin(t * 22.0)
				ph += TAU * f4 / rate
				v = (sin(ph) * 0.35 + sin(ph * 2.01) * 0.25 + sin(ph * 3.02) * 0.18 + sin(ph * 0.5) * 0.2 + randf_range(-1, 1) * 0.08) * sin(PI * minf(k * 1.3, 1.0)) * (1.0 - k * 0.3)
			"roar_wizard":
				# unearthly screech: detuned saws falling in pitch, noisy
				var f5: float = 900.0 - 640.0 * k + 40.0 * sin(t * 50.0)
				ph += TAU * f5 / rate
				y = y * 0.5 + randf_range(-1, 1) * 0.5
				v = ((fmod(ph / TAU, 1.0) - 0.5) * 0.6 + (fmod(ph * 1.013 / TAU, 1.0) - 0.5) * 0.5 + sin(ph * 0.5) * 0.3 + y * 0.3) * sin(PI * minf(k * 1.6, 1.0)) * (1.0 - k * 0.4)
			"vanish":
				ph += TAU * (1800.0 - 1500.0 * k) / rate
				y = y * 0.9 + randf_range(-1, 1) * 0.1
				v = (y * 2.0 + sin(ph) * 0.2) * sin(PI * k)
			"stab":
				ph += TAU * (3200.0 - 2400.0 * k) / rate
				v = sin(ph) * 0.35 * exp(-t * 18.0) + randf_range(-0.2, 0.2) * exp(-t * 40.0)
			"fireball":
				ph += TAU * (140.0 + 500.0 * k) / rate
				y = y * 0.85 + randf_range(-1, 1) * 0.15
				v = (y * 2.2 + sin(ph) * 0.4) * sin(PI * k) * (1.0 + 0.5 * sin(t * 90.0))
			"clang":
				y = y * 0.5 + randf_range(-1, 1) * 0.5
				v = (sin(TAU * 1250.0 * t) * 0.4 + sin(TAU * 2210.0 * t) * 0.3 + sin(TAU * 3480.0 * t) * 0.2) * exp(-t * 14.0) + y * exp(-t * 110.0) * 0.6
			"thwip":
				ph += TAU * (3200.0 - 2000.0 * k) / rate
				y = y * 0.5 + randf_range(-1, 1) * 0.5
				v = (sin(ph) * 0.35 + y * 0.35) * sin(PI * minf(k * 1.6, 1.0)) * exp(-k * 3.0)
			"chime":
				v = (sin(TAU * 1320.0 * t) * 0.5 + sin(TAU * 1980.0 * t) * 0.3 + sin(TAU * 2640.0 * t) * 0.2) * exp(-t * 7.0) * (1.0 - exp(-t * 400.0))
			"zap":
				ph += TAU * (1800.0 + 1400.0 * sin(t * 110.0)) / rate
				y = y * 0.4 + randf_range(-1, 1) * 0.6
				v = (signf(sin(ph)) * 0.22 + y * 0.3) * exp(-t * 16.0)
			"bassboom":
				ph += TAU * (72.0 - 48.0 * k) / rate
				y = y * 0.9 + randf_range(-1, 1) * 0.1
				v = sin(ph) * exp(-t * 4.5) * 1.2 + y * 3.0 * exp(-t * 28.0) * 0.6
			"crunch":
				if randf() < 0.16: y = randf_range(-1, 1)
				v = y * exp(-t * 16.0) * 0.9 + sin(TAU * (95.0 - 55.0 * k) * t) * exp(-t * 18.0) * 0.6
			"bignum":
				ph += TAU * (300.0 + 1300.0 * k * k) / rate
				v = sin(ph) * 0.3 * sin(PI * k) + sin(TAU * 55.0 * t) * exp(-t * 3.5) * 0.9 + sin(TAU * 880.0 * t) * exp(-t * 6.0) * 0.2
			"heavy":
				ph += TAU * (62.0 - 30.0 * k) / rate
				y = y * 0.6 + randf_range(-1, 1) * 0.4
				v = sin(ph) * exp(-t * 8.0) * 1.2 + y * exp(-t * 35.0) * 0.7 + sin(TAU * 380.0 * t) * exp(-t * 10.0) * 0.3
			"harp":
				ph += TAU * 523.0 / rate
				v = (sin(ph) * 0.5 + sin(ph * 2.0) * 0.25 + sin(ph * 3.0) * 0.1) * exp(-t * 6.0)
			"thump":
				ph += TAU * (160.0 - 100.0 * k) / rate
				v = sin(ph) * exp(-t * 14.0) + randf_range(-0.3, 0.3) * exp(-t * 50.0)
		data.encode_s16(i * 2, int(clampf(v, -1.0, 1.0) * 30000))
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = rate
	w.stereo = false
	w.data = data
	return w

static func popup_text(parent: Node, pos: Vector2, text: String, col: Color) -> void:
	var l := Label.new()
	l.text = L(text)
	l.position = pos + Vector2(-30, -60)
	l.z_index = 120
	l.add_theme_font_size_override("font_size", 20)
	l.add_theme_color_override("font_color", col)
	l.add_theme_color_override("font_outline_color", Color.BLACK)
	l.add_theme_constant_override("outline_size", 6)
	parent.add_child(l)
	var t := l.create_tween().set_parallel(true)
	t.tween_property(l, "position:y", l.position.y - 40, 0.9)
	t.tween_property(l, "modulate:a", 0.0, 0.5).set_delay(0.5)
	t.chain().tween_callback(l.queue_free)

# ---- hero sprites (procedural, outlined + shaded) ----
static func _box(ci: CanvasItem, r: Rect2, c: Color, a: float) -> void:
	ci.draw_rect(r.grow(1.6), Color(0.05, 0.04, 0.07, a))
	var cc := c
	cc.a = a
	ci.draw_rect(r, cc)
	var hl := c.lightened(0.28)
	hl.a = a
	ci.draw_rect(Rect2(r.position, Vector2(r.size.x, minf(3.0, r.size.y))), hl)
	var sh := c.darkened(0.3)
	sh.a = a
	ci.draw_rect(Rect2(r.position.x, r.end.y - minf(3.0, r.size.y), r.size.x, minf(3.0, r.size.y)), sh)

static func draw_hero(ci: CanvasItem, p: Vector2, fx: float, style: String, flash := false, pose := "", a := 1.0) -> void:
	if use_sprites and tex("ai_" + style) != null:
		ai_hero(ci, p, fx, style, pose, flash, a)
		return
	if use_sprites and tex("hero_" + style) != null:
		hero_sprite(ci, p, fx, style, pose, flash, a)
		return
	var sg := 1.0 if fx >= 0.0 else -1.0
	ci.draw_set_transform(p, 0.0, Vector2(1.3 * sg, 1.3))
	var skin := Color(0.96, 0.8, 0.66)
	var robe := Color(0.9, 0.5, 0.15)
	var trim := Color(0.55, 0.15, 0.1)
	var hair := Color(0.1, 0.1, 0.12)
	var dark := Color(0.3, 0.2, 0.15)
	var boot := Color(0.25, 0.16, 0.1)
	var cape := Color(0, 0, 0, 0)
	match style:
		"monk":
			robe = Color(0.92, 0.52, 0.14); trim = Color(0.6, 0.12, 0.1); dark = Color(0.5, 0.28, 0.1)
		"knight":
			robe = Color(0.62, 0.68, 0.78); trim = Color(0.85, 0.7, 0.25); hair = Color(0.4, 0.45, 0.55); dark = Color(0.38, 0.42, 0.52); cape = Color(0.72, 0.12, 0.16)
		"ranger":
			robe = Color(0.2, 0.22, 0.32); trim = Color(0.5, 0.25, 0.65); hair = Color(0.15, 0.15, 0.22); dark = Color(0.14, 0.15, 0.22); cape = Color(0.16, 0.17, 0.26); boot = Color(0.1, 0.1, 0.14)
		"cleric":
			robe = Color(0.96, 0.95, 0.88); trim = Color(0.92, 0.72, 0.2); hair = Color(0.95, 0.8, 0.3); dark = Color(0.8, 0.78, 0.7)
		"wizard":
			robe = Color(0.36, 0.3, 0.75); trim = Color(0.95, 0.8, 0.3); hair = Color(0.9, 0.9, 0.95); dark = Color(0.24, 0.2, 0.55)
	if flash:
		skin = Color.WHITE; robe = Color.WHITE; trim = Color.WHITE; hair = Color.WHITE; dark = Color.WHITE; boot = Color.WHITE
	ci.draw_rect(Rect2(-14, 15, 28, 5), Color(0, 0, 0, 0.35 * a))
	if cape.a > 0.0:
		_box(ci, Rect2(-14, -14, 12, 31), cape, a)
	if style == "cleric":
		_box(ci, Rect2(-11, 4, 22, 14), robe, a)
	else:
		_box(ci, Rect2(-8, 5, 6, 12), dark, a)
		if pose != "kick": _box(ci, Rect2(2, 5, 6, 12), dark, a)
		_box(ci, Rect2(-9, 14, 8, 5), boot, a)
		if pose != "kick": _box(ci, Rect2(1, 14, 8, 5), boot, a)
	_box(ci, Rect2(-10, -13, 20, 19), robe, a)
	_box(ci, Rect2(-10, 2, 20, 4), trim, a)
	_box(ci, Rect2(-14, -11, 5, 14), dark if style != "monk" else skin, a)
	if pose == "punch":
		_box(ci, Rect2(8, -12, 22, 6), skin if style == "monk" else robe, a)
		var fc := skin
		fc.a = a
		ci.draw_circle(Vector2(33, -9), 7.5, Color(0.05, 0.04, 0.07, a))
		ci.draw_circle(Vector2(33, -9), 6, fc)
	else:
		_box(ci, Rect2(9, -11, 5, 14), robe if style != "monk" else skin, a)
	if pose == "kick":
		var dk := dark
		dk.a = a
		ci.draw_line(Vector2(0, 8), Vector2(34, 0), Color(0.05, 0.04, 0.07, a), 11)
		ci.draw_line(Vector2(0, 8), Vector2(34, 0), dk, 8)
		var sk := skin
		sk.a = a
		ci.draw_circle(Vector2(37, -1), 7, sk)
	_box(ci, Rect2(-7, -28, 14, 15), skin, a)
	_box(ci, Rect2(-8, -30, 16, 6), hair, a)
	var ink := Color(0.05, 0.04, 0.07, a)
	var vy := face_vy
	# smooth turn: side view -> front (down) / back (up) blended by vy
	var av := absf(vy)
	if vy < -0.3:
		var ba := clampf((-vy - 0.3) / 0.5, 0.0, 1.0)
		var hc := hair
		hc.a = a * ba
		ci.draw_rect(Rect2(-7, -28, 14, 15), hc)
	if vy < 0.6:
		var ea := clampf(1.0 - (-vy - 0.1) / 0.4, 0.0, 1.0) if vy < 0.0 else 1.0
		var ey := -22.0 + 3.0 * vy
		var eh := 3.0 if vy > -0.35 else 2.0
		var cx := lerpf(1.5, 0.0, av)
		var sep := lerpf(5.0, 9.0, minf(av * 1.3, 1.0))
		var ink2 := ink
		ink2.a = a * ea
		ci.draw_rect(Rect2(cx - sep * 0.5 - 1.0, ey, 2, eh), ink2)
		ci.draw_rect(Rect2(cx + sep * 0.5 - 1.0, ey, 2, eh), ink2)
	else:
		ci.draw_rect(Rect2(-5, -21 + 3.0 * (vy - 0.6), 2, 3), ink)
		ci.draw_rect(Rect2(3, -21 + 3.0 * (vy - 0.6), 2, 3), ink)
	var tr := trim
	tr.a = a
	var rb := robe
	rb.a = a
	var hr := hair
	hr.a = a
	match style:
		"monk":
			_box(ci, Rect2(-8, -26, 16, 3), Color(0.8, 0.1, 0.1), a)
			ci.draw_line(Vector2(-8, -25), Vector2(-16, -20), Color(0.8, 0.1, 0.1, a), 3)
		"knight":
			_box(ci, Rect2(-9, -32, 18, 12), Color(0.62, 0.68, 0.78) if not flash else Color.WHITE, a)
			ci.draw_rect(Rect2(0, -25, 9, 2), ink)
			ci.draw_colored_polygon(PackedVector2Array([Vector2(-3, -32), Vector2(1, -42), Vector2(6, -32)]), Color(0.8, 0.12, 0.16, a) if not flash else Color.WHITE)
			_box(ci, Rect2(-14, -15, 8, 7), dark if not flash else Color.WHITE, a)
			_box(ci, Rect2(7, -15, 8, 7), dark if not flash else Color.WHITE, a)
			ci.draw_line(Vector2(-6, -9), Vector2(-6, 0), Color(0.85, 0.9, 1.0, 0.6 * a), 2)
		"ranger":
			_box(ci, Rect2(-10, -33, 20, 14), Color(0.2, 0.22, 0.32) if not flash else Color.WHITE, a)
			_box(ci, Rect2(-6, -21, 13, 7), Color(0.4, 0.2, 0.55) if not flash else Color.WHITE, a)
			ci.draw_rect(Rect2(0, -25, 6, 2), Color(0.95, 0.95, 1.0, a))
		"cleric":
			ci.draw_rect(Rect2(-8, -30, 16, 3), tr)
			_box(ci, Rect2(-2, -10, 4, 12), tr, a)
			_box(ci, Rect2(-6, -6, 12, 4), tr, a)
		"wizard":
			_box(ci, Rect2(-13, -32, 26, 4), rb, a)
			ci.draw_colored_polygon(PackedVector2Array([Vector2(-9, -32), Vector2(2, -56), Vector2(10, -32)]), rb)
			ci.draw_circle(Vector2(1, -42), 2.5, tr)
			ci.draw_colored_polygon(PackedVector2Array([Vector2(-6, -16), Vector2(6, -16), Vector2(0, -3)]), Color(0.92, 0.92, 0.96, a))
	if hero_tier >= 1:
		var ec := elem_color(hero_elem)
		ec.a = a
		_box(ci, Rect2(-14, -14, 6, 6), ec, a)
		_box(ci, Rect2(8, -14, 6, 6), ec, a)
		ci.draw_rect(Rect2(-10, -2, 20, 2), Color(ec.r, ec.g, ec.b, 0.9 * a))
	if hero_tier >= 2:
		var ec2 := elem_color(hero_elem)
		var pu := 1.0 + 0.15 * sin(Time.get_ticks_msec() * 0.01)
		ci.draw_circle(Vector2(0, -2), 26 * pu, Color(ec2.r, ec2.g, ec2.b, 0.10 * a))
		ci.draw_arc(Vector2(0, -40), 10, 0, TAU, 18, Color(1.0, 0.9, 0.4, 0.9 * a), 2.0)
	if hero_tier >= 3:
		var ec3 := elem_color(hero_elem)
		var fl := sin(Time.get_ticks_msec() * 0.008) * 4.0
		ci.draw_colored_polygon(PackedVector2Array([Vector2(-8, -14), Vector2(-34, -30 + fl), Vector2(-26, -8), Vector2(-30, 8 + fl), Vector2(-8, 2)]), Color(ec3.r, ec3.g, ec3.b, 0.55 * a))
		ci.draw_colored_polygon(PackedVector2Array([Vector2(8, -14), Vector2(34, -30 + fl), Vector2(26, -8), Vector2(30, 8 + fl), Vector2(8, 2)]), Color(ec3.r, ec3.g, ec3.b, 0.55 * a))
	ci.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

static func skill_glyph(ci: CanvasItem, nm: String, c: Vector2, col: Color, a := 1.0) -> void:
	var w := Color(1, 1, 1, a)
	var k := Color(col.r, col.g, col.b, a)
	match nm:
		"Power Shot", "Multishot", "Heavy Shot":
			ci.draw_line(c + Vector2(-14, 6), c + Vector2(12, -6), w, 4)
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(14, -7), c + Vector2(6, -8), c + Vector2(9, -1)]), k)
			ci.draw_arc(c + Vector2(-8, 0), 11.0, -1.2, 1.2, 8, k, 3)
		"Arrow Rain", "Arrow Storm":
			for i in 4:
				ci.draw_line(c + Vector2(-10 + i * 7, -12), c + Vector2(-13 + i * 7, 6), w, 3)
				ci.draw_circle(c + Vector2(-13 + i * 7, 7), 2.5, k)
		"Gale Step":
			for i in 3: ci.draw_line(c + Vector2(-13, -6 + i * 6), c + Vector2(8 - i * 3, -6 + i * 6), w if i == 1 else k, 3)
			ci.draw_circle(c + Vector2(12, 0), 4, k)
		"Sky Barrage":
			for i in 3: ci.draw_line(c + Vector2(-12, 8), c + Vector2(-2 + i * 9, -12), w, 2)
			ci.draw_circle(c + Vector2(-12, 8), 4, k)
		"Chain Kick":
			ci.draw_line(c + Vector2(-12, 8), c + Vector2(10, -6), w, 5)
			ci.draw_circle(c + Vector2(12, -7), 5, k)
			for i in 3: ci.draw_line(c + Vector2(-14, -4 + i * 5), c + Vector2(-6, -4 + i * 5), k, 2)
		"Dragon":
			var pts := PackedVector2Array()
			for i in 9: pts.append(c + Vector2(-13 + i * 3.2, sin(i * 0.9) * 7))
			ci.draw_polyline(pts, k, 4)
			ci.draw_circle(c + Vector2(13, sin(8 * 0.9) * 7), 4, w)
		"Focus":
			ci.draw_circle(c, 6, w)
			ci.draw_arc(c, 11, 0, TAU, 16, k, 2)
			ci.draw_arc(c, 16, 0, TAU, 16, Color(k.r, k.g, k.b, 0.5 * a), 2)
		"Whirl":
			ci.draw_arc(c, 12, 0, PI * 1.5, 14, w, 3)
			ci.draw_arc(c, 6, PI, PI * 2.5, 10, k, 3)
		"Slayer":
			ci.draw_arc(c + Vector2(0, 6), 15, PI * 1.15, PI * 1.85, 12, k, 6)
			ci.draw_line(c + Vector2(-10, 12), c + Vector2(10, -10), w, 4)
		"War Cry":
			ci.draw_circle(c + Vector2(-8, 0), 5, w)
			for i in 3: ci.draw_arc(c + Vector2(-4, 0), 8 + i * 5, -0.7, 0.7, 8, k, 2)
		"Iron Wall":
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-11, -12), c + Vector2(11, -12), c + Vector2(11, 3), c + Vector2(0, 14), c + Vector2(-11, 3)]), k)
			ci.draw_line(c + Vector2(0, -10), c + Vector2(0, 10), w, 2)
		"Charge":
			for i in 3: ci.draw_polyline(PackedVector2Array([c + Vector2(-12 + i * 8, -9), c + Vector2(-5 + i * 8, 0), c + Vector2(-12 + i * 8, 9)]), w if i == 2 else k, 3)
		"Execute":
			ci.draw_arc(c, 11, 0, TAU, 16, k, 2)
			ci.draw_line(c + Vector2(-15, 0), c + Vector2(15, 0), w, 2)
			ci.draw_line(c + Vector2(0, -15), c + Vector2(0, 15), w, 2)
		"Knives":
			for i in 3:
				var an := -0.7 + i * 0.7
				ci.draw_line(c + Vector2(-8, 8), c + Vector2(-8, 8) + Vector2.from_angle(an - 0.6) * 22, w if i == 1 else k, 3)
		"Vanish":
			ci.draw_circle(c + Vector2(-4, 0), 10, Color(k.r, k.g, k.b, 0.9 * a))
			ci.draw_circle(c + Vector2(3, 0), 8, Color(w.r, w.g, w.b, 0.45 * a))
			ci.draw_circle(c + Vector2(9, 0), 5, Color(w.r, w.g, w.b, 0.2 * a))
		"Smoke":
			ci.draw_circle(c + Vector2(-7, 3), 8, Color(0.7, 0.7, 0.8, 0.8 * a))
			ci.draw_circle(c + Vector2(5, 4), 9, Color(0.6, 0.6, 0.7, 0.8 * a))
			ci.draw_circle(c + Vector2(0, -6), 8, Color(0.8, 0.8, 0.9, 0.8 * a))
		"Prayer":
			ci.draw_line(c + Vector2(0, -13), c + Vector2(0, 13), w, 4)
			ci.draw_line(c + Vector2(-9, -4), c + Vector2(9, -4), w, 4)
			ci.draw_arc(c, 15, 0, TAU, 16, k, 2)
		"Holy":
			for i in 8: ci.draw_line(c + Vector2.from_angle(i * PI / 4) * 5, c + Vector2.from_angle(i * PI / 4) * (14 if i % 2 == 0 else 10), w if i % 2 == 0 else k, 3)
		"Judge":
			ci.draw_line(c + Vector2(0, -15), c + Vector2(0, 8), w, 6)
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-9, 6), c + Vector2(9, 6), c + Vector2(0, 15)]), k)
		"Sanctum":
			ci.draw_arc(c, 14, 0, TAU, 20, k, 3)
			ci.draw_arc(c, 8, 0, TAU, 14, w, 2)
			ci.draw_circle(c, 3, w)
		"Meteor":
			ci.draw_line(c + Vector2(-14, -14), c + Vector2(2, 2), Color(k.r, k.g, k.b, 0.6 * a), 7)
			ci.draw_circle(c + Vector2(5, 5), 8, k)
			ci.draw_circle(c + Vector2(3, 3), 4, w)
		"Curse":
			ci.draw_circle(c, 12, Color(0.6, 0.05, 0.1, a))
			ci.draw_line(c + Vector2(-7, -7), c + Vector2(7, 7), w, 3)
			ci.draw_line(c + Vector2(7, -7), c + Vector2(-7, 7), w, 3)
		"Frost":
			for i in 3: ci.draw_line(c + Vector2.from_angle(i * PI / 3) * 14, c - Vector2.from_angle(i * PI / 3) * 14, w if i == 0 else k, 3)
		"Chain":
			ci.draw_polyline(PackedVector2Array([c + Vector2(-12, -10), c + Vector2(-2, -2), c + Vector2(-6, 2), c + Vector2(6, 10), c + Vector2(12, 10)]), w, 4)
			ci.draw_circle(c + Vector2(-12, -10), 3, k)
		"Big Fireball":
			ci.draw_circle(c + Vector2(4, 2), 11, k)
			ci.draw_circle(c + Vector2(4, 2), 6, w)
			for i in 3: ci.draw_line(c + Vector2(-14, -6 + i * 6), c + Vector2(-4, -3 + i * 6), k, 3)
		"Earthquake":
			ci.draw_polyline(PackedVector2Array([c + Vector2(-14, -4), c + Vector2(-5, 2), c + Vector2(-2, -6), c + Vector2(6, 4), c + Vector2(14, -2)]), w, 3)
			ci.draw_line(c + Vector2(-10, 10), c + Vector2(10, 10), k, 3)
		"Palm Quake", "Divine Wrath", "Heaven Fist", "Judgment Blade":
			ci.draw_circle(c, 5, w)
			for i in 10: ci.draw_line(c + Vector2.from_angle(i * TAU / 10) * 8, c + Vector2.from_angle(i * TAU / 10) * (15 if i % 2 == 0 else 12), k, 3)
		"Tiger Claw", "Poison Dart", "Shield Bash":
			for i in 3: ci.draw_line(c + Vector2(-9 + i * 8, -13), c + Vector2(-3 + i * 8, 13), w if i == 1 else k, 4)
		"Arcane Storm", "Whirlwind", "Blink":
			ci.draw_arc(c, 13, 0.2, 2.6, 12, k, 4)
			ci.draw_arc(c, 13, 3.3, 5.7, 12, w, 4)
			ci.draw_circle(c, 3, k)
		"Heal", "Blessing", "Rally", "Iron Body":
			ci.draw_line(c + Vector2(0, -12), c + Vector2(0, 12), k, 6)
			ci.draw_line(c + Vector2(-12, 0), c + Vector2(12, 0), k, 6)
			ci.draw_circle(c, 4, w)
		"Death Mark", "Shadow Step", "Trap", "Smite":
			ci.draw_arc(c, 12, 0, TAU, 16, k, 3)
			ci.draw_line(c + Vector2(-7, -7), c + Vector2(7, 7), w, 3)
			ci.draw_line(c + Vector2(7, -7), c + Vector2(-7, 7), w, 3)
		_:
			ci.draw_circle(c, 9, k)
