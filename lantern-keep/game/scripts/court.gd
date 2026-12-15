extends RefCounted
## One charge per successful knight combo. Geometry and damage use the same points.
const WIDTH := 60.0
const GATE_AXES := [Vector2.RIGHT, Vector2.DOWN, Vector2.LEFT, Vector2.UP]
var bend := true
var trail := PackedVector2Array()
var remaining := 0.0
const LIFE := 0.34

static func gate(world: Vector2, index: int, spread: float) -> Vector2:
	var axis: Vector2 = GATE_AXES[posmod(index,4)]
	return world * 0.5 + axis * (absf(axis.dot(world)) * 0.5 - 95.0) + axis.orthogonal() * clampf(spread,-78.0,78.0)

func cast(origin: Vector2, aim: Vector2, center: Vector2, enemies: Array, already_hit: Array) -> Array:
	var direction := aim.normalized()
	var pivot := center
	var outward := (origin-center).normalized()
	var entry := Vector2(signf(outward.x),0) if absf(outward.x) >= absf(outward.y) else Vector2(0,signf(outward.y))
	if entry == Vector2.ZERO: entry = Vector2.RIGHT
	if bend:
		direction = entry.orthogonal()
		var nearest := INF
		for e in enemies:
			if e.dead or already_hit.has(e): continue
			var offset: Vector2 = e.position - center
			if absf(offset.dot(entry)) > WIDTH or offset.length_squared() >= nearest: continue
			nearest = offset.length_squared()
			if offset.dot(direction) < 0.0: direction = -direction
		trail = PackedVector2Array([origin, pivot, pivot + direction * absf(direction.dot(center))])
	else:
		trail = PackedVector2Array([origin, origin + direction * 980.0])
	remaining = LIFE
	var victims := []
	for e in enemies:
		if e.dead or already_hit.has(e): continue
		for i in range(1,trail.size()):
			if trail[i-1].is_equal_approx(trail[i]): continue
			var near := Geometry2D.get_closest_point_to_segment(e.position,trail[i-1],trail[i])
			if near.distance_squared_to(e.position) <= WIDTH*WIDTH:
				victims.append(e)
				break
	return victims

func paint(c: CanvasItem) -> void:
	if remaining <= 0.0 or trail.size() < 2: return
	var t := remaining/LIFE
	var hue := Color("008c90") if trail.size()==3 else Color("d94c2a")
	for i in range(1,trail.size()):
		var a := trail[i-1]
		var b := trail[i]
		if a.is_equal_approx(b): continue
		c.draw_line(a,b,Color(hue,t*0.23), WIDTH*2*t)
		c.draw_line(a,b,Color(hue,t), 24*t)
		c.draw_line(a,b,Color(1.0,0.98,0.79,t), 10*t)
	if trail.size()==3:
		c.draw_arc(trail[1], 90+185*(1-t),0,TAU,48,Color(hue,t),7*t)
