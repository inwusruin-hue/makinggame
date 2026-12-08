class_name Fx
extends RefCounted
## Hit-feel helpers: hitstop, screen shake, damage numbers, sparks.

static func hitstop(tree: SceneTree, seconds: float) -> void:
	if tree == null: return
	Engine.time_scale = 0.05
	# real-time timer (ignore time scale)
	await tree.create_timer(seconds, true, false, true).timeout
	Engine.time_scale = 1.0

static func damage_number(parent: Node, pos: Vector2, amount: int, crit := false) -> void:
	var l := Label.new()
	l.text = str(amount)
	l.position = pos + Vector2(-10, -30)
	l.z_index = 100
	l.add_theme_font_size_override("font_size", 34 if crit else 22)
	l.add_theme_color_override("font_color", Color(1, 0.85, 0.2) if crit else Color.WHITE)
	l.add_theme_color_override("font_outline_color", Color.BLACK)
	l.add_theme_constant_override("outline_size", 6)
	parent.add_child(l)
	var t := l.create_tween().set_parallel(true)
	t.tween_property(l, "position:y", l.position.y - 50, 0.5).set_ease(Tween.EASE_OUT)
	t.tween_property(l, "modulate:a", 0.0, 0.5).set_delay(0.2)
	t.chain().tween_callback(l.queue_free)

static func sparks(parent: Node, pos: Vector2, dir: Vector2, big := false, col := Color(1.0, 0.9, 0.5)) -> void:
	var p := CPUParticles2D.new()
	p.position = pos
	p.emitting = true
	p.one_shot = true
	p.explosiveness = 1.0
	p.amount = 18 if big else 8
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
	if tr: tr.create_timer(0.6).timeout.connect(p.queue_free)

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
	l.text = text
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
