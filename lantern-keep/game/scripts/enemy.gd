class_name Enemy
extends Node2D
## Shadow ghoul: walks to the lantern, can be hit/knocked back.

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
var curse_t := 0.0
var ac := 4
const CURSE_AC := 10

func _process(delta: float) -> void:
	if dead: return
	flash = maxf(0.0, flash - delta)
	var spd := speed
	if curse_t > 0.0: curse_t -= delta
	var to := target - position
	if knock.length() > 5.0:
		position += knock * delta
		knock = knock.move_toward(Vector2.ZERO, 900.0 * delta)
	elif to.length() > 50.0:
		position += to.normalized() * spd * delta
	else:
		atk_cd -= delta
		if atk_cd <= 0.0:
			atk_cd = 1.0
			hit_lantern.emit(5)
	queue_redraw()

func cur_ac() -> int:
	return ac - (CURSE_AC if curse_t > 0.0 else 0)

func take_hit(dmg: int, dir: Vector2, force: float) -> void:
	if dead: return
	dmg = maxi(1, dmg - cur_ac())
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
	var fx := signf(target.x - position.x)
	Fx.draw_person(self, Vector2.ZERO, fx, Color(0.35, 0.2, 0.5), Color(0.55, 0.6, 0.5), Color(0.15, 0.08, 0.2), flash > 0.0)
	if curse_t > 0.0:
		var pul := 0.6 + 0.4 * sin(Time.get_ticks_msec() * 0.012)
		draw_arc(Vector2(0, 6), 26, 0, TAU, 20, Color(0.7, 0.2, 0.9, pul), 3)
	var w := 40.0
	var ratio := clampf(float(hp) / max_hp, 0.0, 1.0)
	draw_rect(Rect2(-w / 2 - 1, -41, w + 2, 8), Color.BLACK)
	draw_rect(Rect2(-w / 2, -40, w * ratio, 6), Color(0.9, 0.15, 0.15))
	var acc := Color(0.8, 0.4, 1.0) if curse_t > 0.0 else Color(0.8, 0.85, 0.9)
	draw_string(ThemeDB.fallback_font, Vector2(-14, -45), "AC %d" % cur_ac(), HORIZONTAL_ALIGNMENT_LEFT, -1, 13, acc)
