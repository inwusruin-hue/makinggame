extends SceneTree
## Offline, deterministic source art. Run from game/ with godot --headless -s art/forge.gd
## Godot's SVG rasterizer bakes these into textures. No runtime SVG or asset dependencies.

func _init() -> void:
	bake("sun_court", 2200, 1238, courtyard())
	var sheet := ""
	for i in SIGILS.size():
		for tier in 3:
			sheet += group(i * 48, tier * 48, emblem(i, tier))
	bake("relics", 48 * SIGILS.size(), 144, sheet)
	var frames := ""
	for row in 6:
		for col in 8:
			frames += group(col * 64, row * 64, frame(row, col))
	bake("inlays", 512, 384, frames)
	quit()

func bake(key: String, w: int, h: int, body: String) -> void:
	var image := Image.new()
	var xml := '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d">%s</svg>' % [w, h, body]
	var result := image.load_svg_from_string(xml)
	if result != OK or image.save_png("res://art/" + key + ".png") != OK:
		push_error("Could not bake " + key)
		quit(1)

func group(x: int, y: int, body: String, angle := 0) -> String:
	return '<g transform="translate(%d %d) rotate(%d)">%s</g>' % [x, y, angle, body]

func path(d: String, fill: String, stroke := "none", w := 1.0) -> String:
	return '<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>' % [d, fill, stroke, w]

func ring(r: int, fill: String, stroke: String, w: int) -> String:
	return '<circle r="%d" fill="%s" stroke="%s" stroke-width="%d"/>' % [r, fill, stroke, w]

func courtyard() -> String:
	var rng := RandomNumberGenerator.new()
	rng.seed = 1612
	var floor_art := path("M0 0H2200V1238H0Z", "#988f80")
	var stones := ["#d9ceba","#d5cbb7","#ddd3bf","#e1d8c6","#d8cfbd","#d1c8b6"]
	for j in range(-1, 41):
		for i in range(-1, 19):
			var tile := path("M-62 0L0-31 62 0 0 31Z", stones[rng.randi_range(0, 5)])
			tile += path("M-60 0L0-30 60 0", "none", "#f8efd8", 2)
			tile += path("M-60 0L0 30 60 0 0 27Z", "#bdb29f")
			if rng.randf() < 0.15:
				tile += path("M-24-19l8 10 9 1 3 6m-12-7l-7 2", "none", "#b7ad9e", 1.5)
			floor_art += group(12 + 128*i + 64*(j%2), 11 + j*32, tile)
	# Four open causeways meet at the twin wyrm seal. Slate border, brass stringers.
	var court := ""
	for axis in 4:
		var span := 1064 if axis%2 == 0 else 583
		var lane := path("M0-99H%dV99H0Z" % span, "#c1bbab")
		for edge in [-1,1]:
			lane += group(0, edge*92, path("M0-9H%dV9H0Z"%span, "#637774") + path("M0 0H%d"%span, "none","#e8c786",4))
		for x in range(285, span-45, 64):
			lane += group(x,0,path("M0-80H60V80H0Z","#d8d3bf","#aea996",2)+path("M2 77V-77H58M2 0H60","none","#f2ead3",2))
		for x in range(365,span,192):
			lane += group(x,0,path("M-22 0L8-18 0 0 8 18Z","#8d9e93","#f9e7b3",3))
		court += group(0,0,lane,axis*90)
	court += ring(297,"#e8d9b3","#48615f",7) + ring(283,"#506d69","#c19c57",5)
	court += ring(250,"#d6c6a5","#f7d794",4) + ring(232,"#c2c0ab","#ae925b",4)
	for i in 36:
		court += group(0,0,path("M0-278L6-267 0-256-6-267Z","#efce88" if i%3==0 else "#9db5a7"),10*i)
	# Two original angular dragon profiles chasing the same lantern.
	for turn in [0,180]:
		var wyrm := path("M-207 64Q-257-82-103-189L-122-154-67-184-90-147-33-174-53-139 9-153 45-131 96-139 76-120 111-101 90-78 45-95 64-79 53-68 1-91-45-84-27-105Q-154-95-185 29L-195 6Z","#678580","#efdfb8",5)
		wyrm += path("M-184-36Q-132-154-18-123L-67-116-55-128Q-124-114-184-36M22-123L55-114 38-109Z","#fff0bb")
		wyrm += path("M61-129L18-190-36-212 23-171 32-143-6-159 21-126Z","#ad9059","#ffe5aa",3)
		wyrm += path("M75-107Q153-58 168-121Q176-153 141-137","none","#947745",4)
		court += group(0,0,wyrm,turn)
	court += ring(83,"#a9a793","#e8d29b",5)
	floor_art += group(1100,619,court)
	# Continuous ironwork except for the four spawn gates. Recesses and alternating crenels.
	for side in 4:
		var half := 1100 if side%2==0 else 619
		var edge := 619 if side%2==0 else 1100
		var wall := ""
		for sign_x in [-1,1]:
			var rail := path("M116 0H%dV53H116Z"%half,"#394950") + path("M116 44H%dV62H116Z"%half,"#69695f")
			for u in range(132,half,24):
				rail += group(u,0,path("M-3 50V18L-7 16 0 2 7 16 3 18V50Z","#192d37","#8faaa6",2))
			for y in [23,42]:
				rail += group(0,y,path("M116 0H%d"%half,"none","#a6aca1",4))
			for u in range(120,half+1,192):
				var pier := path("M-23 15H23V66H-23Z","#5c676a","#33464b",4)+path("M-24 4H24V46H-24Z","#c2b9a1","#494e4b",4)
				pier += path("M-18 10H18V40H-18Z","#758a85","#fce2a3",3)+path("M0 10L12 25 0 40-12 25Z","#eec574")
				if u==120:
					pier += path("M-17 49H17V115L0 99-17 115Z","#913e39","#dbb56c",3)+path("M0 60L9 76 0 92-9 76Z","#ffda89")
				rail += group(u,0,pier)
			wall += '<g transform="scale(%d 1)">%s</g>'%[sign_x,rail]
		floor_art += group(1100,619,group(0,-edge,wall),side*90)
	return floor_art

# Outline, light-facing planes, gem socket. First eight columns are the core set.
const SIGILS := [
	["M40 5L37 18 21 33 25 39 21 41 15 35 9 42 5 38 12 31 6 25 10 23 16 27 30 10Z","M38 8L17 30 15 27 30 12Z M12 31L7 38 10 39 15 34Z",17,31],
	["M7 33L9 15 18 9 24 5 30 9 39 15 41 33 30 41 29 28 35 22 26 25 24 39 22 25 13 22 19 28 18 41Z","M10 19L12 15 21 10 22 21 14 18Z M27 11L36 16 27 19Z M11 26L16 31 16 37 10 32Z",24,15],
	["M5 22L7 12 16 7 20 13 28 13 32 7 41 12 43 22 36 20 34 33 37 38 24 42 11 38 14 33 12 20Z","M7 17L15 10 17 14 12 17Z M15 18L23 22 23 30 16 26Z M32 18L26 22 26 28 32 24Z M14 36L23 38 23 40Z",24,21],
	["M10 34L7 23 10 20 14 23 12 13 16 11 20 17 19 8 24 7 27 16 28 8 33 10 33 17 37 14 40 18 36 28 38 37 19 42Z","M11 24L21 30 34 26 32 31 19 35Z M21 11L25 21 22 24 19 17Z M16 15L19 24 16 22Z",25,34],
	["M7 37L8 32 16 27 12 12 27 7 30 16 39 14 38 31 41 38 32 41 28 37 21 41Z","M15 14L25 10 26 15 17 18Z M9 34L20 29 24 34 16 37Z M29 21L37 17 36 25 30 27Z",23,24],
	["M16 8L32 8 37 16 39 28 43 40 32 36 24 42 15 37 5 40 11 23 12 15Z","M14 18L21 15 13 34 9 36Z M26 16L30 15 33 32 28 27Z M20 30L24 20 24 38 18 35Z",24,13],
	["M10 28A14 14 0 1 0 38 28A14 14 0 1 0 10 28 M16 28A8 8 0 1 1 32 28A8 8 0 1 1 16 28 M13 12L18 6H30L35 12 24 22Z","M13 30L15 34 20 38 18 39 13 36Z M33 21L36 25 36 28 33 26Z",24,13],
	["M6 9L10 7 14 19 24 25 34 19 38 7 42 9 38 22 31 27 34 32 24 43 14 32 17 27 10 22Z","M9 11L12 19 19 25 13 22Z M17 32L23 28 22 39Z M35 20L39 11 38 18Z",24,32],
	["M7 37Q3 6 36 7L41 5 38 13Q11 12 13 38L6 42Z M12 32L34 10 38 15 16 36Z","M10 26Q11 10 30 10L22 13Z M16 30L30 16 17 28Z",20,21],
	["M6 39L25 18 21 9 30 6 41 9 42 19 33 26 29 23 10 42Z","M9 39L26 20 27 22Z M23 11L31 8 27 15Z",33,16]
]
const METALS := ["#9eadaf","#3a94be","#9b4b75"]
const GEMS := ["#ffae53","#69fcff","#fff191"]

func emblem(i: int, tier: int) -> String:
	var v: Array = SIGILS[i]
	var ink := "#142234"
	var g := ""
	if tier > 0:
		for side in [-1,1]:
			g += '<g transform="translate(24 24) scale(%d 1)">'%side + path("M6 3L19-9 16 2 9 8Z",GEMS[tier],ink,2) + '</g>'
	if tier == 2:
		g += path("M24 3L27 11 35 6 31 17H17L13 6 21 11Z","#ffc855",ink,2)
	g += path(v[0],METALS[tier],ink,4) + path(v[0],METALS[tier],["#d2c1a1","#94dffc","#ffca69"][tier],1.4)
	g += path(v[1],"#fff6da")
	g += group(v[2],v[3],path("M0-6L6 0 0 6-6 0Z",GEMS[tier],ink,2)+path("M0-4L3 0H-3Z","#ffffff"))
	return g

func frame(t: int, f: int) -> String:
	var metal: String = ["#718298","#dbeafa","#ffbf45","#c5a4fc","#62efff","#79bdff"][t]
	var out := path("M8 2H56L62 8V56L56 62H8L2 56V8Z","none","#152734",4)
	for i in 4:
		var col := metal
		if t == 3: col = ["#ff99c1","#ffd77a","#67f4da","#9db3ff"][i]
		if t == 5 and i%2: col = "#ff5c77"
		var edge := path("M-30-23L-23-30H23","none",col,2)
		if t>0: edge += path("M-26-18V-23L-23-26H-14","none",col,2)
		if t>1: edge += path("M-10-30L0-26 10-30Z",col)
		if t>=4: edge += path("M-30-27L-26-31-21-23-23-21Z",col,"#ffffff",1)
		out += group(32,32,edge,i*90)
	if t>0 and f>0 and f<7:
		out += group(8+7*f,5,path("M-6 0L-1-1 0-5 1-1 6 0 1 1 0 6-1 1Z","#ffffff"))
	return out
