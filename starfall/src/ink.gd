extends Node2D
# Small immediate-mode primitives. Tests can collect the same draw list without a GPU.
const IMAGES := {
	"relics":preload("res://art/relics.png"),
	"hero0":preload("res://art/pl_knight_df.png"),
	"hero1":preload("res://art/pl_wizard_df.png"),
	"hero2":preload("res://art/pl_bowman_df.png"),
	"torso0":preload("res://art/torso0.png"),
	"torso1":preload("res://art/torso1.png"),
	"torso2":preload("res://art/torso2.png"),
	"gear0":preload("res://art/gear0.png"),
	"gear1":preload("res://art/gear1.png"),
	"gear2":preload("res://art/gear2.png"),
	"leftfoot0":preload("res://art/leftfoot0.png"),
	"leftfoot1":preload("res://art/leftfoot1.png"),
	"leftfoot2":preload("res://art/leftfoot2.png"),
	"rightfoot0":preload("res://art/rightfoot0.png"),
	"rightfoot1":preload("res://art/rightfoot1.png"),
	"rightfoot2":preload("res://art/rightfoot2.png"),
	"portal":preload("res://art/portal.png"),
	"map":preload("res://art/moss.png"),"cover":preload("res://art/dusk.png"),
	"bolt0":preload("res://art/bolt0.png"),"bolt1":preload("res://art/bolt1.png"),"bolt2":preload("res://art/bolt2.png"),
	"hit0":preload("res://art/hit0.png"),"hit1":preload("res://art/hit1.png"),"hit2":preload("res://art/hit2.png"),
	"shard":preload("res://art/shard.png"),
	"maw0":preload("res://art/maw0.png"),
	"maw1":preload("res://art/maw1.png"),
	"maw2":preload("res://art/maw2.png"),
	"maw3":preload("res://art/maw3.png"),
	"wraith0":preload("res://art/wraith0.png"),
	"wraith1":preload("res://art/wraith1.png"),
	"wraith2":preload("res://art/wraith2.png"),
	"wraith3":preload("res://art/wraith3.png"),
	"brute0":preload("res://art/brute0.png"),
	"brute1":preload("res://art/brute1.png"),
	"king0":preload("res://art/king0.png"),
	"king1":preload("res://art/king1.png")
}
const TYPE := preload("res://art/GroveKR.otf")
const DARK := Color("16213b")
const CREAM := Color("fff4ca")
const GOLD := Color("ffd276")
const MINT := Color("6af4dc")
const WHITE := Color.WHITE
var recording := false
var commands := []
var offset := Vector2.ZERO
var face := FontVariation.new()

func _init() -> void:
	face.base_font = TYPE
	face.variation_embolden = 0.06

func pic(key: String, center: Vector2, size: Vector2, turn := 0.0, color := Color.WHITE) -> void:
	var p := center+offset
	if recording:
		commands.append(["i",key,p.x,p.y,size.x,size.y,turn,color.a,color.r])
		return
	draw_set_transform(p,turn,Vector2(signf(size.x),1))
	draw_texture_rect(IMAGES[key],Rect2(-size.abs()*0.5,size.abs()),false,color)
	draw_set_transform(Vector2.ZERO,0,Vector2.ONE)

func line(a: Vector2,b: Vector2,color: Color,w := 2.0) -> void:
	a += offset
	b += offset
	if recording:
		commands.append(["l",a.x,a.y,b.x,b.y,color.to_html(),w])
		return
	draw_line(a,b,color,w,true)

func oval(p: Vector2,rx: float,ry: float,color: Color,stroke := 0.0) -> void:
	if rx<=0.1 or ry<=0.1: return
	p += offset
	if recording:
		commands.append(["o",p.x,p.y,rx,ry,color.to_html(),stroke])
		return
	draw_set_transform(p,0,Vector2(1,ry/rx))
	if stroke>0: draw_arc(Vector2.ZERO,rx,0,TAU,48,color,stroke,true)
	else: draw_circle(Vector2.ZERO,rx,color)
	draw_set_transform(Vector2.ZERO,0,Vector2.ONE)

func shape(points: PackedVector2Array,color: Color) -> void:
	for i in points.size(): points[i] += offset
	if recording:
		var row := ["p",color.to_html()]
		for p in points: row.append(p.x); row.append(p.y)
		commands.append(row)
		return
	draw_colored_polygon(points,color)

func label(s: String,p: Vector2,px: int,color := Color.WHITE,stroke := 3) -> void:
	p = (p+offset).round()
	if recording:
		commands.append(["t",s,p.x,p.y,px,color.to_html(),stroke])
		return
	var left := (p+Vector2(-face.get_string_size(s,HORIZONTAL_ALIGNMENT_LEFT,-1,px).x*0.5,px*0.34)).round()
	if stroke>0: draw_string_outline(face,left,s,HORIZONTAL_ALIGNMENT_LEFT,-1,px,stroke,Color(DARK,color.a))
	draw_string(face,left,s,HORIZONTAL_ALIGNMENT_LEFT,-1,px,color)

func panel(x: float,y: float,w: float,h: float,fill: Color,edge: Color,cut := 9.0) -> void:
	var c := minf(cut,minf(h,w)*0.38)
	var pts := PackedVector2Array([Vector2(x+c,y),Vector2(x+w-c,y),Vector2(x+w,y+c),Vector2(x+w,y+h-c),Vector2(x+w-c,y+h),Vector2(x+c,y+h),Vector2(x,y+h-c),Vector2(x,y+c)])
	shape(pts.duplicate(),fill)
	for i in pts.size(): line(pts[i],pts[(i+1)%8],edge,1.6)

func gem(p: Vector2,r: float,tint: Color) -> void:
	shape(PackedVector2Array([p+Vector2.UP*r,p+Vector2.RIGHT*r*0.78,p+Vector2.DOWN*r,p+Vector2.LEFT*r*0.78]),tint)
	shape(PackedVector2Array([p+Vector2.UP*r*0.8,p,p+Vector2.LEFT*r*0.62]),Color.WHITE)
