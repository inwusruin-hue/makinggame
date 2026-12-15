extends Control
## 48px art with a separate 64px socket. Cache textures via Fx; animate only on selection.
const SLOTS := ["weapon","helm","armor","gloves","boots","cape","ring","necklace","bow","staff"]
const STEPS := [1,5,10,20,30]
var column := 0
var grade := 0
var stage := 0
var frame := 0
var elapsed := 0.0

static func tier(g: Dictionary) -> int:
	if g.get("legend",false) or str(g.get("name","")).begins_with("Mythril ") or str(g.get("name","")).begins_with("Dragon "): return 2
	if g.get("epic",false) or str(g.get("name","")).begins_with("Steel "): return 1
	return 0

static func border(enh: int) -> int:
	return STEPS.bsearch(enh,false)

static func slot_index(slot: String, job: String) -> int:
	if slot=="weapon":
		if job=="bowman": return 8
		if job=="wizard": return 9
	return SLOTS.find(slot)

func setup(index: int, quality: int, enhancement: int, selected: bool) -> void:
	column = index
	grade = clampi(quality,0,2)
	stage = border(enhancement)
	mouse_filter = MOUSE_FILTER_IGNORE
	texture_filter = TEXTURE_FILTER_NEAREST
	set_process(selected and stage>0)

func _process(delta: float) -> void:
	elapsed += delta
	frame = mini(int(elapsed*12),7)
	queue_redraw()
	if frame==7: set_process(false)

func _draw() -> void:
	paint(self,Vector2.ZERO,64, column,grade,stage,frame)

static func paint(c: CanvasItem, center: Vector2, width: float, index: int, quality: int, inlay: int, shine: int) -> void:
	var box := Rect2(center-Vector2.ONE*width*0.5,Vector2.ONE*width)
	c.draw_rect(box.grow(-2),Color("152433"))
	c.draw_texture_rect_region(Fx.tex("relics"),box.grow(-width/8.0),Rect2(index*48,quality*48,48,48))
	c.draw_texture_rect_region(Fx.tex("inlays"),box,Rect2(shine*64,inlay*64,64,64))
