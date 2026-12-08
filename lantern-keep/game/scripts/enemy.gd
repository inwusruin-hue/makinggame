class_name Enemy
extends Node2D
## Shadow crawler: walks to the lantern, can be hit/knocked back.

var hp := 30
var max_hp := 30
var speed := 70.0
var target := Vector2.ZERO
var knock := Vector2.ZERO
var flash := 0.0
var dead := false
signal died(e)
signal hit_lantern(dmg)
var atk_cd := 0.0

func _process(delta: float) -> void:
	if dead: return
	flash = maxf(0.0, flash - delta)
	var to := target - position
	if knock.length() > 5.0:
		position += knock * delta
		knock = knock.move_toward(Vector2.ZERO, 900.0 * delta)
	elif to.length() > 50.0:
		position += to.normalized() * speed * delta
	else:
		atk_cd -= delta
		if atk_cd <= 0.0:
			atk_cd = 1.0
			hit_lantern.emit(5)
	queue_redraw()

func take_hit(dmg: int, dir: Vector2, force: float) -> void:
	if dead: return
	hp -= dmg
	flash = 0.12
	knock = dir * force
	scale = Vector2(1.3, 0.7)
	create_tween().tween_property(self, "scale", Vector2.ONE, 0.15)
	if hp <= 0:
		dead = true
		died.emit(self)
		var t := create_tween()
		t.tween_property(self, "modulate:a", 0.0, 0.2)
		t.tween_callback(queue_free)

func _draw() -> void:
	var c := Color.WHITE if flash > 0.0 else Color(0.35, 0.2, 0.5)
	draw_circle(Vector2.ZERO, 16, c)
	# HP bar
	var w := 40.0
	var ratio := clampf(float(hp) / max_hp, 0.0, 1.0)
	draw_rect(Rect2(-w / 2 - 1, -33, w + 2, 8), Color.BLACK)
	draw_rect(Rect2(-w / 2, -32, w * ratio, 6), Color(0.9, 0.15, 0.15))
	draw_circle(Vector2(-5, -4), 3, Color.RED if flash <= 0.0 else Color.BLACK)
	draw_circle(Vector2(5, -4), 3, Color.RED if flash <= 0.0 else Color.BLACK)
