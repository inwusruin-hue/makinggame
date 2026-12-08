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

static func sparks(parent: Node, pos: Vector2, dir: Vector2, big := false) -> void:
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
	p.color = Color(1.0, 0.9, 0.5)
	p.z_index = 90
	parent.add_child(p)
	var tr: SceneTree = parent.get_tree() if parent.is_inside_tree() else null
	if tr: tr.create_timer(0.6).timeout.connect(p.queue_free)
