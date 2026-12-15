extends Node2D
## Lantern Keep prototype: day (prep) -> night (waves), Monk with 3-hit combo.

const Court := preload("res://scripts/court.gd")
const Relic := preload("res://scripts/relic_icon.gd")
var court := Court.new()
var stance_button: Button
var motion := true
var pending_skill := -1
const BUFFER := 0.12
const MANUAL_KEYS := [KEY_Q, KEY_E, KEY_R, KEY_F, KEY_T, KEY_Z, KEY_X, KEY_C]

const DAY_TIME := 1.0
const WORLD := Vector2(2200, 1238)  # 12-13: map shrunk ~30% so the whole field fits on one screen
# 12-13: ranger(야행자)/cleric(찬송사) retired from play (data kept so old code/refs/revival still work)
const RETIRED_JOBS := ["ranger", "cleric", "monk"]
const JOBS := {
	"monk": {"name": "Ironfist", "desc": "Punch combo\nChain kick, Dragon\nFocus, Whirl", "robe": Color(0.9, 0.55, 0.2), "hair": Color(0.1, 0.1, 0.1), "col": Color(1.0, 0.7, 0.2), "skills": [["Chain Kick", 4.0], ["Dragon", 6.0], ["Focus", 12.0], ["Whirl", 9.0]]},
	"knight": {"name": "Bladeguard", "desc": "Sword swings\nSlayer, War cry\nIron wall, Charge", "robe": Color(0.55, 0.62, 0.75), "hair": Color(0.35, 0.25, 0.15), "col": Color(0.7, 0.8, 1.0), "skills": [["Slayer", 5.0], ["War Cry", 10.0], ["Iron Wall", 15.0], ["Charge", 9.0]]},
	"ranger": {"name": "Nightstalker", "desc": "Stealth backstab\nExecute, Knives\nVanish, Shadow Clone", "robe": Color(0.25, 0.5, 0.3), "hair": Color(0.45, 0.3, 0.1), "col": Color(0.4, 0.9, 0.5), "skills": [["Execute", 6.0], ["Knives", 8.0], ["Vanish", 5.0], ["Shadow Clone", 12.0]]},
	"cleric": {"name": "Hymnweaver", "desc": "Music attack\nPrayer, Holy light\nJudgment, Sanctum", "robe": Color(0.95, 0.95, 0.9), "hair": Color(0.9, 0.75, 0.2), "col": Color(1.0, 0.9, 0.5), "skills": [["Song", 3.0], ["Prayer", 12.0], ["Holy", 10.0], ["Chorus", 14.0]]},
	"bowman": {"name": "Galebow", "desc": "Bow shots\nPower shot, Arrow rain\nGale step, Sky barrage", "robe": Color(0.3, 0.6, 0.45), "hair": Color(0.85, 0.8, 0.5), "col": Color(0.5, 1.0, 0.75), "skills": [["Power Shot", 5.0], ["Arrow Rain", 8.0], ["Gale Step", 6.0], ["Sky Barrage", 10.0]]},
	"wizard": {"name": "Starcaller", "desc": "Staff fireball\nMeteor, CURSE\nFrost, Lightning", "robe": Color(0.4, 0.3, 0.7), "hair": Color(0.8, 0.8, 0.9), "col": Color(0.5, 0.7, 1.0), "skills": [["Meteor", 15.0], ["Curse", 3.0], ["Frost", 9.0], ["Chain", 6.0]]},
}
const CARDS := [
	{"id": "atk", "name": "Might", "desc": "All damage +%d%%", "lo": 15, "hi": 15},
	{"id": "mag", "name": "Arcana", "desc": "All damage +%d%% (casters)", "lo": 15, "hi": 15},
	{"id": "castle", "name": "Fortify", "desc": "Castle max HP +%d%%", "lo": 10, "hi": 30},
	{"id": "speed", "name": "Swift Boots", "desc": "Move speed +%d%%", "lo": 5, "hi": 15},
	{"id": "cd", "name": "Quick Hands", "desc": "Cooldowns -%d%%", "lo": 5, "hi": 15},
	{"id": "drop", "name": "Lucky Drops", "desc": "Item drop rate +%d%%", "lo": 5, "hi": 15},
	{"id": "restore", "name": "Full Restore", "desc": "Castle HP to full", "lo": 0, "hi": 0},
	{"id": "str", "name": "Strength", "desc": "STR +%d (see stats)", "lo": 1, "hi": 3},
	{"id": "dex", "name": "Dexterity", "desc": "DEX +%d (crit, dodge)", "lo": 1, "hi": 3},
	{"id": "con", "name": "Constitution", "desc": "CON +%d (hero HP)", "lo": 1, "hi": 3},
	{"id": "int", "name": "Intellect", "desc": "INT +%d (skill power)", "lo": 1, "hi": 3},
	{"id": "wis", "name": "Wisdom", "desc": "WIS +%d (cooldowns, regen)", "lo": 1, "hi": 3},
	{"id": "m_fire", "name": "Fire Attunement", "desc": "Fire attunement +%d (damage vs fire monsters)", "lo": 1, "hi": 3},
	{"id": "m_water", "name": "Water Attunement", "desc": "Water attunement +%d (damage vs water monsters)", "lo": 1, "hi": 3},
	{"id": "m_wind", "name": "Wind Attunement", "desc": "Wind attunement +%d (damage vs wind monsters)", "lo": 1, "hi": 3},
	{"id": "m_earth", "name": "Earth Attunement", "desc": "Earth attunement +%d (damage vs earth monsters)", "lo": 1, "hi": 3},
]
const STAT_INFO := {
	"str": ["knight", "Damage up", "Damage taken down"],
	"dex": ["ranger", "Damage up, crit, dodge", "Crit chance and dodge"],
	"con": ["monk", "Damage up, hero HP", "Hero HP up"],
	"int": ["wizard", "Damage up, skill power", "Skill power up"],
	"wis": ["cleric", "Damage up, faster cooldown", "Faster cooldown, HP regen"],
}
const ATTACK_RANGE := 70.0
const COMBO := [
	{"dmg": 10, "force": 260.0, "stop": 0.05, "shake": 4.0, "reach": 70.0},
	{"dmg": 12, "force": 320.0, "stop": 0.06, "shake": 6.0, "reach": 70.0},
	{"dmg": 22, "force": 620.0, "stop": 0.12, "shake": 14.0, "reach": 90.0},
]

var job := "monk"
var level := 1
var xp := 0
var pending_cards := 0
const SKILL_LEVELS := [3, 10, 18, 26]
const WIZARD_LEVELS := [26, 3, 10, 18]  # Curse first, Meteor last
func skill_unlock(i: int) -> int:
	return WIZARD_LEVELS[i] if job == "wizard" else SKILL_LEVELS[i]
func slot_order() -> Array:
	var o := [0, 1, 2, 3]
	o.sort_custom(func(a, b): return skill_unlock(a) < skill_unlock(b) or (skill_unlock(a) == skill_unlock(b) and a < b))
	return o
var speed_label: Label
var speed_btns: Array = []
var chosen := false
var paused := false
var choosing := false
var cds := [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
const ADV_LEVELS := [35, 45]
const ADV_KEYS := ["Z", "X"]
# max 6 skill slots (Q E R F Z X); each slot evolves with its skill level (tier 2 at Lv11, tier 3 at Lv21)
const ADV := {
	"monk": [["Tiger Claw", 9.0], ["Heaven Fist", 30.0]],
	"knight": [["Whirlwind", 9.0], ["Judgment Blade", 30.0]],
	"ranger": [["Poison Dart", 8.0], ["Death Mark", 25.0]],
	"cleric": [["Smite", 10.0], ["Divine Wrath", 30.0]],
	"wizard": [["Big Fireball", 8.0], ["Earthquake", 12.0]],
	"bowman": [["Multishot", 8.0], ["Arrow Storm", 25.0]],
}
const ADV_DESC := {
	"monk": ["Rake a line of enemies ahead with golden claws.", "Heaven Fist: a giant fist crushes the strongest enemy."],
	"knight": ["Spin: damage everything around you.", "Judgment Blade: massive damage to all enemies nearby."],
	"ranger": ["Three poison darts at the nearest enemies.", "Death Mark: curse the strongest enemy and deal 30% max HP."],
	"cleric": ["Smite 5 random enemies with light.", "Divine Wrath: holy blast across the whole area."],
	"wizard": ["Hurl a huge fireball that explodes for massive area damage.", "Earthquake: the ground splits open, 3 tremors."],
	"bowman": ["Loose a fan of 7 piercing arrows from your bow.", "Arrow Storm: three waves of arrows burst out in every direction."],
}
# evolved names for tier 2 / tier 3 of each of the 6 slots (Q E R F Z X)
const EVO := {
	"monk": [["Thunder Kick", "Dragon Barrage"], ["Twin Dragons", "Sky Dragon"], ["Inner Focus", "Enlightenment"], ["Cyclone", "Storm Fist"], ["Tiger Fury", "Tiger God"], ["Heaven Fist II", "Fist of Heaven"]],
	"knight": [["Great Slayer", "Dawn Slayer"], ["Battle Roar", "Warlord Cry"], ["Steel Wall", "Bastion"], ["Lancer Charge", "Gallant Rush"], ["Tempest", "Blade Storm"], ["Judgment II", "Final Verdict"]],
	"ranger": [["Sure Kill", "Reaper's Mark"], ["Blade Fan", "Blade Storm"], ["Shade", "Void Cloak"], ["Twin Shade", "Phantom Legion"], ["Venom Darts", "Plague Rain"], ["Death Mark II", "Doom Mark"]],
	"cleric": [["Duet", "Chorale"], ["Litany", "Hymn of Light"], ["Radiance", "Sunburst"], ["Great Chorus", "Heaven's Chorus"], ["Holy Lance", "Heaven's Spear"], ["Wrath II", "Judgment Day"]],
	"bowman": [["Heavy Shot", "Dragon Piercer"], ["Arrow Monsoon", "Arrow Tempest"], ["Gust Step", "Tempest Step"], ["Sky Volley", "Heaven Volley"], ["Fan Shot", "Hundred Arrows"], ["Storm II", "Storm of Ten Thousand"]],
	"wizard": [["Meteor Swarm", "Starfall"], ["Hex", "Doom Curse"], ["Glacier", "Absolute Zero"], ["Storm Chain", "Thunder God"], ["Inferno Sphere", "Sun Orb"], ["Quake II", "World Breaker"]],
}
const ELEM := {"monk": "fire", "knight": "earth", "ranger": "wind", "bowman": "wind", "cleric": "water", "wizard": "fire"}
const WEAPONS := {
	"monk": ["Cloth Wraps", "Iron Knuckles", "Steel Gauntlets", "Dragon Fists", "Heaven Fists"],
	"knight": ["Iron Sword", "Steel Sword", "Knight Blade", "Hero Sword", "Dawn Blade"],
	"ranger": ["Rusty Dagger", "Steel Dagger", "Chain Whip", "Venom Whip", "Shadow Edge"],
	"cleric": ["Wood Lute", "Silver Lute", "Harp", "Holy Harp", "Angel Harp"],
	"bowman": ["Short Bow", "Hunter Bow", "Gale Bow", "Storm Bow", "Sky Bow"],
	"wizard": ["Oak Staff", "Crystal Staff", "Arcane Staff", "Star Staff", "Sage Staff"],
}
const SHOP_ITEMS := {"potion": ["Potion (castle +25%, you +50%)", 80], "bomb": ["Bomb (hits all)", 150], "haste": ["Haste (8s fast attacks)", 120], "shield": ["Aegis (8s half damage)", 130], "freeze": ["Frost Bomb (freeze all)", 160], "elixir": ["Elixir (reset cooldowns)", 200], "mega": ["Mega Potion (full heal)", 300]}
const NECKLACE_COST := 1000
const ELEM_NECK_COST := 400
const EARRING_COST := 6000
var tip_text := ""
var tip_t := 0.0

func show_tip(t: String) -> void:
	tip_text = t
	tip_t = 3.5
	sfx("note", -2.0, 1.4)
var earrings := 0
var elem_pick := ""
var neck_owned: Array = []
var weapon_enh := 0
var weapon_lv := 0
var cur_theme := 0
const THEMES := [
	{"name": "Stone Keep", "tile": Color(0.20, 0.19, 0.185), "plaza": Color(0.28, 0.29, 0.34), "wall": Color(0.26, 0.17, 0.14), "moss": Color(0.2, 0.45, 0.2), "part": Color(1.0, 0.65, 0.25), "down": false},
	{"name": "Mossy Forest", "tile": Color(0.13, 0.2, 0.12), "plaza": Color(0.2, 0.3, 0.22), "wall": Color(0.2, 0.15, 0.1), "moss": Color(0.25, 0.6, 0.25), "part": Color(0.6, 1.0, 0.4), "down": true},
	{"name": "Scorched Desert", "tile": Color(0.32, 0.26, 0.16), "plaza": Color(0.4, 0.34, 0.24), "wall": Color(0.4, 0.28, 0.16), "moss": Color(0.5, 0.4, 0.2), "part": Color(0.95, 0.8, 0.5), "down": false},
	{"name": "Frozen Plains", "tile": Color(0.2, 0.26, 0.32), "plaza": Color(0.3, 0.38, 0.46), "wall": Color(0.3, 0.36, 0.44), "moss": Color(0.8, 0.92, 1.0), "part": Color(0.9, 0.97, 1.0), "down": true},
	{"name": "Lava Hell", "tile": Color(0.2, 0.1, 0.1), "plaza": Color(0.3, 0.14, 0.14), "wall": Color(0.28, 0.1, 0.08), "moss": Color(0.8, 0.2, 0.05), "part": Color(1.0, 0.4, 0.1), "down": false},
]

func theme_idx() -> int:
	return act_idx() % 5

func act_idx() -> int:
	return (maxi(wave, 1) - 1) / Data.ACT_LEN

func theme_decor(tp: Vector2, hsh: int, th_i: int, dim: float) -> void:
	if hsh % 9 != 0: return
	var tms := Time.get_ticks_msec() * 0.001
	match th_i:
		1:
			for gi in 3: draw_line(tp + Vector2(16 + gi * 12, 44), tp + Vector2(14 + gi * 12 + (gi - 1) * 4, 30), Color(0.3 * dim, 0.7 * dim, 0.3 * dim), 2)
			if hsh % 18 == 0: draw_circle(tp + Vector2(40, 22), 3, Color(1.0 * dim, 0.8 * dim, 0.3 * dim))
		2:
			draw_arc(tp + Vector2(32, 40), 22, PI * 1.1, PI * 1.9, 8, Color(0.5 * dim, 0.42 * dim, 0.24 * dim, 0.6), 2)
			draw_arc(tp + Vector2(32, 48), 14, PI * 1.1, PI * 1.9, 8, Color(0.55 * dim, 0.46 * dim, 0.28 * dim, 0.5), 2)
		3:
			draw_line(tp + Vector2(12, 50), tp + Vector2(30, 20), Color(0.8 * dim, 0.92 * dim, 1.0 * dim, 0.7), 2)
			draw_line(tp + Vector2(30, 20), tp + Vector2(46, 28), Color(0.8 * dim, 0.92 * dim, 1.0 * dim, 0.5), 2)
			draw_circle(tp + Vector2(44, 46), 3, Color(1, 1, 1, 0.6))
		4:
			var pu := 0.55 + 0.35 * sin(tms * 2.0 + hsh % 7)
			draw_line(tp + Vector2(8, 20), tp + Vector2(28, 34), Color(1.0, 0.45, 0.1, pu), 3)
			draw_line(tp + Vector2(28, 34), tp + Vector2(52, 30), Color(1.0, 0.6, 0.15, pu), 2)
			draw_line(tp + Vector2(28, 34), tp + Vector2(34, 56), Color(1.0, 0.35, 0.08, pu), 2)

var _dm := 1.0

func draw_logo(c: Control) -> void:
	var font := ThemeDB.fallback_font
	var e := Vector2(80, 76)
	for k in 4:
		c.draw_circle(e, 78.0 - k * 10.0, Color(1.0, 0.7, 0.2, 0.05 + k * 0.02))
	c.draw_circle(e, 58.0, Color(0.9, 0.7, 0.25))
	c.draw_circle(e, 52.0, Color(0.07, 0.09, 0.16))
	c.draw_arc(e, 45.0, 0.0, TAU, 48, Color(0.5, 0.75, 1.0, 0.7), 2.0)
	# castle silhouette
	var st := Color(0.78, 0.8, 0.9)
	c.draw_rect(Rect2(e + Vector2(-26, -2), Vector2(52, 36)), st)
	c.draw_rect(Rect2(e + Vector2(-34, -16), Vector2(16, 50)), st.darkened(0.12))
	c.draw_rect(Rect2(e + Vector2(18, -16), Vector2(16, 50)), st.darkened(0.12))
	for bx in [-34.0, -26.0, -18.0, 18.0, 26.0, 34.0]:
		c.draw_rect(Rect2(e + Vector2(bx - 3.0, -22), Vector2(6, 8)), st.darkened(0.12))
	c.draw_rect(Rect2(e + Vector2(-8, 14), Vector2(16, 20)), Color(0.07, 0.09, 0.16))
	c.draw_rect(Rect2(e + Vector2(-3, -34), Vector2(6, 34)), st.darkened(0.2))
	# lantern flame
	c.draw_circle(e + Vector2(0, -42), 14.0, Color(1.0, 0.8, 0.3, 0.25))
	c.draw_colored_polygon(PackedVector2Array([e + Vector2(0, -60), e + Vector2(7, -42), e + Vector2(0, -34), e + Vector2(-7, -42)]), Color(1.0, 0.75, 0.2))
	c.draw_colored_polygon(PackedVector2Array([e + Vector2(0, -52), e + Vector2(3, -42), e + Vector2(0, -38), e + Vector2(-3, -42)]), Color(1.0, 0.95, 0.7))
	# name
	c.draw_string(font, Vector2(158, 84), "SIEGE", HORIZONTAL_ALIGNMENT_LEFT, -1, 72, Color(0.25, 0.1, 0.03))
	c.draw_string(font, Vector2(154, 80), "SIEGE", HORIZONTAL_ALIGNMENT_LEFT, -1, 72, Color(1.0, 0.85, 0.35))
	c.draw_string(font, Vector2(158, 116), L("Endless Waves"), HORIZONTAL_ALIGNMENT_LEFT, -1, 26, Color(0.75, 0.88, 1.0))
	c.draw_line(Vector2(158, 94), Vector2(430, 94), Color(1.0, 0.8, 0.3, 0.6), 2.0)

func switch_lang() -> void:
	if chosen and wave > 0: save_game(true)
	Fx.lang = "en" if Fx.lang == "ko" else "ko"
	save_preferences()
	get_tree().reload_current_scene()

func save_preferences() -> void:
	var c := ConfigFile.new()
	c.load("user://settings.cfg")
	c.set_value("s", "motion", motion)
	c.set_value("s", "lang", Fx.lang)
	c.save("user://settings.cfg")

func L(s: String) -> String:
	return Fx.L(s)

func hds(font: Font, pos: Vector2, text: String, al := HORIZONTAL_ALIGNMENT_LEFT, w := -1.0, fs := 16, col := Color.WHITE) -> void:
	var localized := L(text)
	hudc.draw_string_outline(font, pos, localized, al, w, fs, 4, Color(0.035,0.075,0.12,col.a*0.94))
	hudc.draw_string(font, pos, localized, al, w, fs, col)

func ds(font: Font, pos: Vector2, text: String, al := HORIZONTAL_ALIGNMENT_LEFT, w := -1.0, fs := 16, col := Color.WHITE) -> void:
	draw_string(font, pos, L(text), al, w, fs, col)

func gname(g: Dictionary) -> String:
	var parts := str(g.name).split(" ")
	var en: int = int(g.get("enh", 0))
	var suf := (" +%d" % en) if en > 0 else ""
	return (("%s %s" % [L(parts[0]), L(str(g.slot))]) if Fx.lang == "ko" else str(g.name)) + suf

func c3(r: float, g: float, b: float) -> Color:
	return Color(r * _dm, g * _dm, b * _dm)

func draw_tower(cx: float, by: float, w: float, h: float, roof_h: float, wall: Color, roof: Color) -> void:
	draw_rect(Rect2(cx - w / 2.0, by - h, w, h), wall)
	draw_rect(Rect2(cx - w / 2.0, by - h, w, 4), wall.lightened(0.2))
	draw_rect(Rect2(cx - w / 2.0, by - 8, w, 8), wall.darkened(0.3))
	draw_colored_polygon(PackedVector2Array([Vector2(cx - w / 2.0 - 5, by - h), Vector2(cx, by - h - roof_h), Vector2(cx + w / 2.0 + 5, by - h)]), roof)
	draw_line(Vector2(cx - w / 2.0 - 5, by - h), Vector2(cx, by - h - roof_h), roof.lightened(0.25), 2)
	var wf := 0.75 + 0.25 * sin(Time.get_ticks_msec() * 0.006 + cx)
	draw_rect(Rect2(cx - 3, by - h * 0.62, 6, 10), Color(1.0, 0.85, 0.4, wf))
	if h > 100: draw_rect(Rect2(cx - 3, by - h * 0.32, 6, 10), Color(1.0, 0.85, 0.4, wf))

func draw_wall(cx: float, by: float, w: float, h: float, col: Color) -> void:
	draw_rect(Rect2(cx - w / 2.0, by - h, w, h), col)
	draw_rect(Rect2(cx - w / 2.0, by - h, w, 5), col.lightened(0.18))
	var nb := int(w / 22.0)
	for i in nb: draw_rect(Rect2(cx - w / 2.0 + i * (w / nb) + 2, by - h - 8, w / nb - 6, 9), col)
	for i in nb: draw_line(Vector2(cx - w / 2.0 + i * (w / nb), by - h + 5), Vector2(cx - w / 2.0 + i * (w / nb), by), col.darkened(0.25), 1)

func draw_gate(cx: float, by: float, w: float, h: float) -> void:
	draw_rect(Rect2(cx - w / 2.0, by - h, w, h), c3(0.2, 0.13, 0.08))
	draw_circle(Vector2(cx, by - h), w / 2.0, c3(0.2, 0.13, 0.08))
	draw_line(Vector2(cx, by - h - w / 2.0), Vector2(cx, by), c3(0.12, 0.08, 0.05), 2)

func draw_flag(x: float, y: float, h: float) -> void:
	draw_line(Vector2(x, y), Vector2(x, y - h), c3(0.35, 0.28, 0.2), 3)
	draw_colored_polygon(PackedVector2Array([Vector2(x, y - h), Vector2(x + 26, y - h + 7 + sin(Time.get_ticks_msec() * 0.006) * 3.0), Vector2(x, y - h + 16)]), c3(0.75, 0.12, 0.16))

func draw_building(st: int, dim: float) -> void:
	_dm = dim
	var cx := lantern_pos.x
	var by := lantern_pos.y + 14.0
	var tms := Time.get_ticks_msec() * 0.001
	var kt: Texture2D = Fx.tex("keep_%d" % mini(st, 5))
	if kt != null:
		var kw: float = [150.0, 210.0, 320.0, 340.0, 420.0, 470.0][mini(st, 5)] * 0.65
		var kh := kw * kt.get_height() / kt.get_width()
		var kc := Color(dim, dim, dim, 1.0)
		draw_circle(Vector2(cx, by + 30.0 + kh * 0.0), kw * 0.0, Color(0, 0, 0, 0.0))
		if barrier_hp > 0:
			var br: float = clampf(float(barrier_hp) / float(maxi(barrier_max, 1)), 0.2, 1.0)
			var pulse := 0.75 + 0.25 * sin(tms * 3.0)
			for gr: float in [9.0, 5.0, 2.5]:
				var ga: float = (0.3 if gr > 6.0 else (0.5 if gr > 3.0 else 0.8)) * br * pulse
				for gi in 12:
					var go: Vector2 = Vector2.from_angle(gi * TAU / 12.0) * gr
					draw_texture_rect(kt, Rect2(cx - kw * 0.5 + go.x, by + 30.0 - kh * 0.78 + go.y, kw, kh), false, Color(0.5, 1.2, 4.0, ga * maxf(dim, 0.7)))
		draw_texture_rect(kt, Rect2(cx - kw * 0.5, by + 30.0 - kh * 0.78, kw, kh), false, kc)
		if st >= 5: draw_circle(Vector2(cx, by - kh * 0.45), kw * 0.6, Color(1.0, 0.9, 0.5, 0.05 + 0.02 * sin(tms * 2.0)))
		return
	match mini(st, 5):
		0:
			draw_rect(Rect2(cx - 34, by - 34, 68, 34), c3(0.5, 0.36, 0.2))
			for i in 4: draw_line(Vector2(cx - 34 + i * 17, by - 34), Vector2(cx - 34 + i * 17, by), c3(0.36, 0.25, 0.14), 2)
			draw_colored_polygon(PackedVector2Array([Vector2(cx - 46, by - 32), Vector2(cx, by - 68), Vector2(cx + 46, by - 32)]), c3(0.72, 0.6, 0.26))
			draw_rect(Rect2(cx - 8, by - 20, 16, 20), c3(0.25, 0.15, 0.08))
			draw_rect(Rect2(cx + 16, by - 27, 10, 10), Color(1.0, 0.85, 0.4, 0.8 + 0.2 * sin(tms * 5.0)))
		1:
			draw_rect(Rect2(cx - 54, by - 42, 108, 42), c3(0.62, 0.58, 0.5))
			draw_rect(Rect2(cx + 30, by - 84, 12, 36), c3(0.4, 0.35, 0.32))
			for i in 3: draw_circle(Vector2(cx + 36 + sin(tms + i) * 6.0, by - 92 - i * 14), 5 + i * 2, Color(0.8, 0.8, 0.85, 0.35 - i * 0.08))
			draw_colored_polygon(PackedVector2Array([Vector2(cx - 66, by - 40), Vector2(cx, by - 84), Vector2(cx + 66, by - 40)]), c3(0.6, 0.15, 0.12))
			draw_rect(Rect2(cx - 9, by - 24, 18, 24), c3(0.28, 0.17, 0.1))
			for wx in [-34.0, 26.0]: draw_rect(Rect2(cx + wx, by - 30, 12, 12), Color(1.0, 0.85, 0.4, 0.8 + 0.2 * sin(tms * 5.0 + wx)))
		2:
			draw_wall(cx, by, 168.0, 48.0, c3(0.45, 0.45, 0.5))
			draw_tower(cx - 84, by, 34.0, 84.0, 30.0, c3(0.5, 0.5, 0.56), c3(0.5, 0.2, 0.2))
			draw_tower(cx + 84, by, 34.0, 84.0, 30.0, c3(0.5, 0.5, 0.56), c3(0.5, 0.2, 0.2))
			draw_gate(cx, by, 36.0, 30.0)
			draw_flag(cx, by - 56.0, 40.0)
		3:
			draw_wall(cx, by, 216.0, 54.0, c3(0.5, 0.5, 0.56))
			draw_tower(cx - 108, by, 40.0, 96.0, 38.0, c3(0.55, 0.55, 0.62), c3(0.55, 0.15, 0.2))
			draw_tower(cx + 108, by, 40.0, 96.0, 38.0, c3(0.55, 0.55, 0.62), c3(0.55, 0.15, 0.2))
			draw_tower(cx, by - 40.0, 72.0, 90.0, 50.0, c3(0.56, 0.56, 0.64), c3(0.55, 0.15, 0.2))
			draw_gate(cx, by, 40.0, 34.0)
			draw_flag(cx, by - 180.0, 36.0)
		4:
			draw_circle(Vector2(cx, by - 60), 200, Color(1.0, 0.85, 0.4, 0.05))
			draw_wall(cx, by, 270.0, 60.0, c3(0.52, 0.52, 0.6))
			draw_tower(cx - 135, by, 48.0, 120.0, 46.0, c3(0.58, 0.58, 0.66), c3(0.6, 0.14, 0.2))
			draw_tower(cx + 135, by, 48.0, 120.0, 46.0, c3(0.58, 0.58, 0.66), c3(0.6, 0.14, 0.2))
			draw_tower(cx - 75, by, 36.0, 100.0, 34.0, c3(0.56, 0.56, 0.64), c3(0.6, 0.14, 0.2))
			draw_tower(cx + 75, by, 36.0, 100.0, 34.0, c3(0.56, 0.56, 0.64), c3(0.6, 0.14, 0.2))
			draw_tower(cx, by - 50.0, 92.0, 110.0, 66.0, c3(0.6, 0.6, 0.7), c3(0.62, 0.14, 0.22))
			draw_rect(Rect2(cx - 46, by - 100, 92, 4), c3(0.9, 0.72, 0.25))
			draw_gate(cx, by, 46.0, 40.0)
			draw_flag(cx, by - 226.0, 44.0)
		_:
			draw_circle(Vector2(cx, by - 90), 280, Color(1.0, 0.9, 0.5, 0.07 + 0.02 * sin(tms * 2.0)))
			draw_wall(cx, by, 360.0, 66.0, c3(0.55, 0.55, 0.64))
			for tx in [-180.0, 180.0]: draw_tower(cx + tx, by, 54.0, 140.0, 55.0, c3(0.6, 0.6, 0.7), c3(0.65, 0.12, 0.22))
			for tx2 in [-118.0, 118.0]: draw_tower(cx + tx2, by, 42.0, 118.0, 42.0, c3(0.58, 0.58, 0.68), c3(0.65, 0.12, 0.22))
			for tx3 in [-66.0, 66.0]: draw_tower(cx + tx3, by - 40.0, 22.0, 190.0, 44.0, c3(0.62, 0.62, 0.72), c3(0.9, 0.72, 0.25))
			draw_tower(cx, by - 60.0, 120.0, 130.0, 90.0, c3(0.64, 0.64, 0.74), c3(0.7, 0.12, 0.25))
			draw_rect(Rect2(cx - 60, by - 120, 120, 5), c3(0.95, 0.78, 0.3))
			draw_gate(cx, by, 52.0, 46.0)
			var oy := by - 330.0 + sin(tms * 2.0) * 6.0
			draw_line(Vector2(cx, oy), Vector2(cx, oy - 300), Color(0.7, 0.9, 1.0, 0.18), 10)
			draw_circle(Vector2(cx, oy), 16, Color(0.6, 0.9, 1.0, 0.3))
			draw_colored_polygon(PackedVector2Array([Vector2(cx, oy - 14), Vector2(cx + 10, oy), Vector2(cx, oy + 14), Vector2(cx - 10, oy)]), Color(0.7, 0.95, 1.0))
			draw_arc(Vector2(cx, oy), 30, 0, TAU, 24, Color(1.0, 0.95, 0.6, 0.6), 3)

# torch flames change look as the keep evolves: colour, size, number of tongues, sparks
const FLAME_STYLES := [
	[Color(1.0, 0.6, 0.15), Color(1.0, 0.92, 0.5), 1.0, 1],
	[Color(1.0, 0.7, 0.15), Color(1.0, 0.95, 0.6), 1.15, 1],
	[Color(1.0, 0.85, 0.2), Color(1.0, 1.0, 0.7), 1.25, 2],
	[Color(1.0, 0.25, 0.1), Color(1.0, 0.75, 0.3), 1.35, 3],
	[Color(0.3, 0.6, 1.0), Color(0.9, 0.97, 1.0), 1.45, 3],
	[Color(0.2, 0.95, 0.85), Color(0.9, 1.0, 1.0), 1.5, 3],
	[Color(0.4, 1.0, 0.3), Color(0.95, 1.0, 0.7), 1.55, 3],
	[Color(0.75, 0.4, 1.0), Color(1.0, 0.9, 1.0), 1.6, 3],
	[Color(1.0, 0.95, 0.7), Color(1.0, 1.0, 1.0), 1.7, 3],
	[Color(1.0, 0.5, 0.5), Color(1.0, 1.0, 1.0), 1.8, 3],
]

func flame_style(stage: int) -> Array:
	var st: Array = FLAME_STYLES[clampi(stage, 0, FLAME_STYLES.size() - 1)]
	if stage >= 9:
		var hue: float = fmod(Time.get_ticks_msec() * 0.0004, 1.0)
		return [Color.from_hsv(hue, 0.8, 1.0), Color.from_hsv(fmod(hue + 0.5, 1.0), 0.2, 1.0), st[2], st[3]]
	return st

func draw_flame(base: Vector2, fl: float, stage: int, seed_v: float) -> void:
	var st: Array = flame_style(stage)
	var c1: Color = st[0]
	var c2: Color = st[1]
	var sz: float = float(st[2])
	var tg: int = int(st[3])
	draw_circle(base + Vector2(0, -8), 34.0 * sz * fl, Color(c1.r, c1.g, c1.b, 0.10))
	draw_circle(base + Vector2(0, -8), 20.0 * sz * fl, Color(c1.r, c1.g, c1.b, 0.14))
	var tm2 := Time.get_ticks_msec() * 0.001
	for ti in tg:
		var off: float = 0.0 if tg == 1 else (ti - (tg - 1) * 0.5) * 7.0 * sz
		var hh: float = (16.0 if ti == tg / 2 else 11.0) * fl * sz * (1.0 + 0.2 * sin(tm2 * 8.0 + seed_v + ti))
		var sway: float = sin(tm2 * 6.0 + seed_v * 1.3 + ti * 2.0) * 3.0
		draw_colored_polygon(PackedVector2Array([base + Vector2(off - 6.0 * sz, -2), base + Vector2(off + sway, -hh), base + Vector2(off + 6.0 * sz, -2)]), c1)
		draw_colored_polygon(PackedVector2Array([base + Vector2(off - 3.0 * sz, -2), base + Vector2(off + sway * 0.6, -hh * 0.55), base + Vector2(off + 3.0 * sz, -2)]), c2)
	if stage >= 5:
		for pi in 3:
			var pp: float = fmod(tm2 * 0.9 + pi * 0.33 + seed_v * 0.1, 1.0)
			draw_circle(base + Vector2(sin(seed_v + pi * 2.0 + tm2) * 8.0, -10.0 - pp * 34.0), 1.8 * (1.0 - pp) + 0.4, Color(c2.r, c2.g, c2.b, 1.0 - pp))

func draw_keep_extras(cs: float, dim: float) -> void:
	var tms2 := Time.get_ticks_msec() * 0.001
	var tint := keep_tint()
	var c := lantern_pos
	# tier 6+ crowns
	if keep_stage >= 6:
		var n6 := keep_stage - 5
		for k in n6 * 2:
			var an := PI + (k + 0.5) * PI / (n6 * 2.0)
			var p := c + Vector2.from_angle(an) * (210.0 * cs) + Vector2(0, -60)
			draw_colored_polygon(PackedVector2Array([p + Vector2(-9, 20), p + Vector2(0, -26 - 6 * n6), p + Vector2(9, 20)]), Color(0.5 * dim, 0.85 * dim, 1.0 * dim, 0.85))
	if keep_stage >= 8:
		for k in 6:
			var p2 := c + Vector2.from_angle(tms2 * 0.6 + k * TAU / 6.0) * (240.0 * cs) + Vector2(0, -40)
			draw_circle(p2, 7.0, Color(1.0, 0.95, 0.5, 0.9))
			draw_circle(p2, 14.0, Color(1.0, 0.9, 0.4, 0.2))
	# aura grows with enhancement
	if keep_tot > 0:
		draw_circle(c, 120.0 + minf(keep_tot, 120.0), Color(tint.r, tint.g, tint.b, 0.03 + minf(keep_tot, 100.0) * 0.0006))
	# one gem per enhancement level on the plaza ring (max 60)
	var ng := mini(keep_tot, 60)
	for k in ng:
		var an2 := k * TAU / 60.0 - PI / 2.0
		var gp := c + Vector2.from_angle(an2) * (172.0 * cs) * Vector2(1.0, 0.8)
		var gc := Color.from_hsv(fposmod(0.55 + 0.016 * k, 1.0), 0.6, 1.0, 0.95)
		draw_colored_polygon(PackedVector2Array([gp + Vector2(0, -7), gp + Vector2(5, 0), gp + Vector2(0, 7), gp + Vector2(-5, 0)]), gc)
	# flags every 10 levels
	for k in mini(keep_tot / 10, 6):
		var fp := c + Vector2(-170.0 * cs + k * 0.0, 120.0 * cs - k * 40.0) if k % 2 == 0 else c + Vector2(170.0 * cs, 120.0 * cs - (k - 1) * 40.0)
		draw_flag(fp.x, fp.y, 60.0)
	# +N label
	var font := ThemeDB.fallback_font
	if keep_tot > 0:
		ds(font, c + Vector2(-110, 175.0 * cs + 36.0), "%s  +%d" % [L(KEEP_NAMES[keep_stage]), keep_enh], HORIZONTAL_ALIGNMENT_CENTER, 220, 24, Color(tint.r, tint.g, tint.b, 1.0))

func draw_castle_stage() -> void:
	var st := keep_stage
	if st <= 0: return
	var cs := 1.0 + 0.08 * st
	var tms := Time.get_ticks_msec() * 0.001
	var n := 4 + 2 * mini(st, 2)
	for i in n:
		var an := i * TAU / n + TAU / 16.0
		var tp := lantern_pos + Vector2.from_angle(an) * (150.0 * cs * 0.65)
		draw_circle(tp, 50.0, Color(1.0, 0.85, 0.4, 0.05 + 0.02 * st))
		draw_rect(Rect2(tp.x - 11, tp.y - 26, 22, 34), Color(0.3, 0.3, 0.36))
		draw_rect(Rect2(tp.x - 11, tp.y - 26, 22, 4), Color(0.5, 0.5, 0.58))
		draw_circle(tp + Vector2(0, -10), 4, Color(1.0, 0.9, 0.5))
		draw_colored_polygon(PackedVector2Array([tp + Vector2(-14, -26), tp + Vector2(0, -44), tp + Vector2(14, -26)]), Color(0.6, 0.15 + 0.1 * st, 0.2))
	if st >= 2: draw_arc(lantern_pos, 132.0 * cs, 0, TAU, 40, Color(1.0, 0.85, 0.35, 0.55), 3)
	if st >= 3:
		for ci in 4:
			var cp := lantern_pos + Vector2.from_angle(tms * 0.6 + ci * TAU / 4.0) * (72.0 * cs) + Vector2(0, -40 + sin(tms * 2.0 + ci) * 6.0)
			draw_line(cp, cp + Vector2(0, -90), Color(0.6, 0.9, 1.0, 0.18), 5)
			draw_colored_polygon(PackedVector2Array([cp + Vector2(0, -12), cp + Vector2(8, 0), cp + Vector2(0, 12), cp + Vector2(-8, 0)]), Color(0.6, 0.9, 1.0))
	if st >= 4:
		for ri in 12:
			var ra := ri * TAU / 12.0 + tms * 0.15
			draw_line(lantern_pos, lantern_pos + Vector2.from_angle(ra) * (260.0 + 40.0 * sin(tms + ri)), Color(1.0, 0.9, 0.5, 0.07), 6)
	if st >= 5:
		var pu := 1.0 + 0.04 * sin(tms * 3.0)
		draw_arc(lantern_pos, 190.0 * pu, 0, TAU, 48, Color(1.0, 0.95, 0.6, 0.6), 4)
		draw_arc(lantern_pos, 212.0 * pu, 0, TAU, 48, Color(0.8, 0.9, 1.0, 0.35), 2)
var stats := {"str": 0, "dex": 0, "con": 0, "int": 0, "wis": 0}
const MAIN_STAT := {"monk": "con", "knight": "str", "ranger": "dex", "bowman": "dex", "cleric": "wis", "wizard": "int"}
var cur_cards: Array = []
var auto_on := true
var auto_btn: Button
var slot_btn: Button
var keep_auto_btn: Button
var keep_auto := false
var keep_auto_t := 0.0
var slot_ready := false
var sound_btn: Button
var sound_on := true

func _notification(what: int) -> void:
	# mute while the window/tab is in the background, restore on return (respects the manual sound toggle)
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_WM_WINDOW_FOCUS_OUT:
		AudioServer.set_bus_mute(0, true)
	elif what == NOTIFICATION_APPLICATION_FOCUS_IN or what == NOTIFICATION_WM_WINDOW_FOCUS_IN:
		AudioServer.set_bus_mute(0, not sound_on)

func toggle_sound() -> void:
	sound_on = not sound_on
	AudioServer.set_bus_mute(0, not sound_on)
	if sound_btn != null: sound_btn.text = L("Sound: %s") % (L("ON") if sound_on else L("OFF"))
const SKILL_DESC := {
	"monk": ["Teleport-kick 3 enemies in a chain (5 at combo 30). The last kick hits twice as hard.", "Ground splits and a dragon surges forward in 3 waves (5 at combo 50).", "Punches get stronger for 5 seconds and your combo never drops.", "Spin and hit everything around you."],
	"knight": ["Heavy forward crash strike. At full rage it hits 80% harder.", "Stun nearby enemies and knock them back. Builds rage.", "Castle takes half damage for 6 seconds. Builds rage.", "Dash forward through enemies. More rage = wider and stronger."],
	"ranger": ["Strike a monster and mark it. A marked target takes 3x and dies at 40% HP. Your HP drops to 30%.", "Throw a fan of knives and mark the monsters ahead.", "Dash forward and turn invisible.", "Summon shadow clones that strike nearby enemies. Also smokes and stuns."],
	"cleric": ["Swap song: Attack (damage +20%) or Guard (castle takes 30% less). A sound wave hits nearby monsters.", "Prayer heals the castle over 4 seconds (double in Guard song).", "A beam of holy light. Long and piercing in the Attack song.", "Grand Chorus: castle +30% HP and all damage x2 for 10 seconds."],
	"bowman": ["A huge piercing arrow that punches through a whole line.", "A ring of arrows flies out from your bow in every direction.", "Leap back on the wind, shooting as you go. Move faster for 2 seconds.", "Arrows streak out of your bow and lock on to the nearest enemies."],
	"wizard": ["Blue meteors fall on up to 8 enemies (cursed ones first). Cursed = one hit.", "Curse all enemies: lowers AC, no damage, red mark.", "Freeze nearby enemies.", "Chain lightning jumps between enemies."],
}
const ITEM_DESC := {"potion": "Heals castle 25% and you 50%.", "bomb": "Damages every enemy on screen.", "haste": "Faster attacks for 8 seconds.", "shield": "Castle and you take half damage for 8s.", "freeze": "Freezes every enemy for 4 seconds.", "elixir": "All skill cooldowns reset instantly.", "mega": "Castle and you fully healed."}
var coin_fx: Array = []
var gold := 0
var inv: Array = []
var rank := 0
var sub_job := ""
var skill_lv := [1, 1, 1, 1, 1, 1]
var shop_open := false
var equip_open := false
var side_btns: Array = []  # left HUD buttons: hidden while a big window is open so they never cover it
var equip_box: Control
var equip_list: VBoxContainer
var shop_box: Control
var shop_list: VBoxContainer
var shop_tab := 0
var shop_page := 0
var auto_potion_cd := 0.0
var shop_grid: GridContainer
var bgm: AudioStreamPlayer
var heart: AudioStreamPlayer

func make_heartbeat() -> AudioStreamWAV:
	# looping 'lub-dub' heartbeat, ~72 bpm
	var rate := 22050
	var n := int(rate * 0.83)
	var data := PackedByteArray()
	data.resize(n * 2)
	for i in n:
		var t := float(i) / rate
		var v := 0.0
		for hb in [[0.0, 1.0, 62.0], [0.24, 0.7, 54.0]]:
			var tt: float = t - hb[0]
			if tt >= 0.0:
				var f: float = hb[2] * (1.0 + 1.2 * exp(-tt * 28.0))
				v += hb[1] * sin(TAU * f * tt) * exp(-tt * 16.0)
		var q := int(clampf(v * 0.95, -1.0, 1.0) * 32000.0)
		data.encode_s16(i * 2, q)
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = rate
	w.stereo = false
	w.data = data
	w.loop_mode = AudioStreamWAV.LOOP_FORWARD
	w.loop_begin = 0
	w.loop_end = n
	return w
var bgm_streams := {}
var bgm_boss := false
var cd_mult := 1.0
func cdm() -> float:
	return cd_mult * (1.0 - minf(0.3, 0.006 * stats.wis)) * (1.3 if (passive_on and job == "wizard") else 1.0) * (1.15 if act_fx() == "heat" else 1.0)

func act_fx() -> String:
	if wave < 1: return "none"
	return str(Data.ACTS[act_idx() % Data.ACTS.size()].fx)
var speed_mult := 1.0
var drop_rate := 0.3
var castle_mult := 1.0
var shield_t := 0.0
var buff_t := 0.0
var move_buff_t := 0.0
var prayer_t := 0.0
var prayer_tick := 0.0
var bolts: Array = []
var beams: Array = []
var rings: Array = []
var slashes: Array = []
var ghosts: Array = []
var lightning: Array = []
var boss_ref = null
var gear := {}
var keep_stage := 0
var total_kills := 0
const KEEP_NAMES := ["Hut", "Cottage", "Fort", "Castle", "Great Castle", "Grand Citadel", "Dragon Keep", "Crystal Citadel", "Star Fortress", "Sky Palace"]
const KEEP_COST := [3000, 12000, 40000, 100000, 250000, 500000, 1000000, 2000000, 4000000]
const KEEP_WAVE := [6, 10, 15, 20, 28, 36, 46, 58, 72]
const KEEP_ENH_REQ := [3, 5, 7, 9, 10, 12, 14, 16, 18]
const KEEP_ENH_BASE := [150, 400, 900, 2000, 4500, 9000, 18000, 36000, 70000, 140000]
const KEEP_MAX := 9
var keep_enh := 0
var best_wave := 0   # replayed waves (after a wave-fail rollback) give no clear gold
var keep_tot := 0
var keep_report: Array = []
var keep_report_t := 0.0
var keep_mode := "tier"
var keep_max_btn: Button

func enh_cap() -> int:
	# endless +N is paced by progress: at most KEEP_ENH_REQ + 2 per wave beyond the tier's unlock wave
	return KEEP_ENH_REQ[mini(keep_stage, KEEP_ENH_REQ.size() - 1)] + 3 + maxi(0, wave - KEEP_WAVE[maxi(keep_stage - 1, 0)]) * 2

func enh_cost() -> int:
	return int(KEEP_ENH_BASE[keep_stage] * pow(1.25, keep_enh))

func tier_ready() -> bool:
	return keep_stage < KEEP_MAX and keep_enh >= KEEP_ENH_REQ[keep_stage] and wave >= KEEP_WAVE[keep_stage] and gold >= KEEP_COST[keep_stage]

func keep_wants() -> String:
	if tier_ready(): return "tier"
	if gold >= enh_cost() * 3 and keep_enh < enh_cap(): return "enh"
	return ""

func keep_hp_mult() -> float:
	return (1.0 + 0.6 * keep_stage) * (1.0 + 0.02 * keep_tot)

func keep_tint() -> Color:
	return Color.from_hsv(fposmod(0.55 + 0.012 * keep_tot, 1.0), clampf(0.28 + 0.004 * keep_tot, 0.28, 0.6), 1.0)

func buy_enh() -> bool:
	if gold < enh_cost() or keep_enh >= enh_cap(): return false
	var o_hp := lantern_max
	var o_br := barrier_cap()
	var o_atk := Fx.dmg_mult
	gold -= enh_cost()
	keep_enh += 1
	keep_tot += 1
	lantern_max = castle_max(maxi(wave, 1))
	lantern_hp += lantern_max - o_hp
	refresh_power()
	barrier_max = barrier_cap()
	barrier_hp = mini(barrier_max, barrier_hp + (barrier_max - o_br))
	keep_report = [L("KEEP +%d") % keep_enh, L("Castle HP  %d -> %d") % [o_hp, lantern_max], L("Barrier  %d -> %d") % [o_br, barrier_max], L("Attack  x%.2f -> x%.2f") % [o_atk, Fx.dmg_mult]]
	keep_report_t = 3.5
	add_ring(lantern_pos, keep_tint(), 150.0 + minf(keep_tot, 100), 0.5)
	sfx("rise", 0.0, 1.0 + minf(keep_tot, 40) * 0.01)
	return true
var keep_box: Control
var keep_lbl: Label
var keep_open := false
var keep_decline_wave := -1
var preview := false
var touch_seen := false
var stick_id := -1
var stick_o := Vector2.ZERO
var stick_v := Vector2.ZERO
var atk_touch_id := -1
const ATK_BTN := Vector2(1130, 500)
const AUTOATK_BTN := Vector2(1130, 385)
var atk_auto := true
var keep_pv: HBoxContainer

func keep_can() -> bool:
	return tier_ready() or gold >= enh_cost()

func open_keep() -> void:
	if not chosen or over or paused or choosing: return
	ask_keep()

func ask_keep() -> void:
	keep_open = true
	choosing = true
	keep_box.visible = true
	keep_mode = "tier" if tier_ready() else "enh"
	keep_max_btn.visible = keep_mode == "enh"
	for ch in keep_pv.get_children(): ch.queue_free()
	make_keep_preview(keep_stage, keep_pv, keep_tot)
	var arr := Label.new()
	arr.text = L("->")
	arr.add_theme_font_size_override("font_size", 40)
	arr.add_theme_color_override("font_color", Color(1.0, 0.85, 0.35))
	keep_pv.add_child(arr)
	if keep_mode == "tier": make_keep_preview(keep_stage + 1, keep_pv, 0)
	else: make_keep_preview(keep_stage, keep_pv, keep_tot + 1)
	if keep_mode == "enh":
		keep_lbl.text = L(L("Enhance your keep?\n%s  +%d  ->  +%d\nCastle HP, barrier and attack all grow a little.\nCost: %d gold   (you have %d)") % [L(KEEP_NAMES[keep_stage]), keep_enh, keep_enh + 1, enh_cost(), gold])
		return
	keep_lbl.text = L(L("Upgrade your keep?\n%s  ->  %s      Castle max HP x%.1f -> x%.1f\nCost: %d gold   (you have %d)") % [L(KEEP_NAMES[keep_stage]), L(KEEP_NAMES[keep_stage + 1]), 1.0 + 0.6 * keep_stage, 1.0 + 0.6 * (keep_stage + 1), KEEP_COST[keep_stage], gold])

func keep_answer(yes: bool) -> void:
	keep_open = false
	keep_box.visible = false
	choosing = false
	if yes:
		if keep_mode == "tier": buy_keep()
		else: buy_enh()
		if keep_can(): ask_keep()
	else:
		keep_decline_wave = wave

func shop_enh() -> void:
	buy_enh()
	build_shop()

func keep_max() -> void:
	var n := 0
	while buy_enh() and n < 500: n += 1
	keep_open = false
	keep_box.visible = false
	choosing = false
	build_shop()

func buy_keep() -> void:
	if not tier_ready(): return
	gold -= KEEP_COST[keep_stage]
	keep_stage += 1
	keep_enh = 0
	var old := lantern_max
	lantern_max = castle_max(maxi(wave, 1))
	lantern_hp += lantern_max - old
	Fx.popup_text(self, lantern_pos + Vector2(0, -150), L("YOUR KEEP GROWS: %s  (Castle HP x%.1f)") % [L(KEEP_NAMES[keep_stage]), keep_hp_mult()], Color(1.0, 0.85, 0.35))
	barrier_max = barrier_cap()
	barrier_hp = barrier_max
	if keep_stage == 2: Fx.popup_text(self, lantern_pos + Vector2(0, -190), L("Keep skill: ARROW TOWER"), Color(0.7, 1.0, 0.7))
	if keep_stage == 5: Fx.popup_text(self, lantern_pos + Vector2(0, -190), L("Keep skill: LANTERN WARD"), Color(0.6, 0.85, 1.0))
	if keep_stage == 9: Fx.popup_text(self, lantern_pos + Vector2(0, -190), L("Keep skill: DRAGON NEST"), Color(1.0, 0.5, 0.2))
	refresh_power()
	flash_t = 0.3
	cam_punch = maxf(cam_punch, 0.05)
	add_ring(lantern_pos, Color(1.0, 0.85, 0.4), 260.0, 0.8)
	sfx("boom", 2.0, 0.8)
	build_shop()
const GEAR_SLOTS := ["Helm", "Armor", "Gloves", "Boots", "Cape", "Belt", "Ring", "Earring", "Necklace", "Crown", "Tabard", "Anklet", "Bracelet"]
const GEAR_EPIC := ["Dragon", "Phoenix", "Abyss", "Titan", "Leviathan", "Griffin", "Eclipse", "Valkyrie", "Inferno", "Glacier", "Thunder", "Sovereign", "Starfall", "Reaper"]
const GEAR_RARE := ["Silver", "Azure", "Crimson", "Jade", "Iron", "Bronze", "Frost", "Ember", "Storm", "Moss", "Amber", "Onyx", "Ivory", "Cobalt"]
var select_box: Control
var pause_box: Control
var card_box: Control
var card_row: HBoxContainer
var player_pos := Vector2(1180, 720)
var swing_len := 0.12
var stab_t := 0.0
var stealth_t := 0.0
var clones: Array = []
var facing := Vector2.RIGHT
var lantern_pos := Vector2(1100, 619)
var lantern_hp := 50
var aim_mark = null
var recent_items: Array = []
var buff_max := {}
var aim_mark_t := 0.0
var lantern_max := 50
var player_hp := 130
var wis_acc := 0.0
var player_max := 130
var hurt_t := 0.0
var calm_t := 0.0
var phase := "day"
var timer := DAY_TIME
var wave := 0
var enemies: Array = []
var to_spawn := 0
var spawn_cd := 0.0
var wave_total := 0
var spawn_dir := 0
var combo_i := 0
var combo_reset := 0.0
var atk_cd := 0.0
var swing := 0.0
var shake := 0.0
var over := false
var meteors: Array = []
var booms: Array = []
var meteor_flash := 0.0
var face_x := 1.0
var face_vis := 0.0
var diag_t := 0.0
var kick_t := 0.0
var items: Array = []
var heal_cd := 5.0
var music_pen := 0.0
var q_targets: Array = []
var q_i := 0
var q_timer := 0.0
var thunder_n := 3
var thunder_t := 0.0
var thunder_stage := 0
var thunder_dir := Vector2.RIGHT
var shocks: Array = []
var notes: Array = []
var cleric_cd := 1.0
var over_box: Control
var over_label: Label
var punch_t := 0.0
var atk_bonus := 0
var mag_bonus := 0
var curse_wave := 0.0
var hudc: Control
var kick_from := Vector2.ZERO
var kick_to := Vector2.ZERO
var boom_cd := 0.0
var sounds := {}
var hud: Label
var cam: Camera2D

func _ready() -> void:
	ck_load()
	if preview:
		set_process(false)
		set_physics_process(false)
		set_process_input(false)
		set_process_unhandled_input(false)
		return
	if cam != null: return
	var cfgs := ConfigFile.new()
	if cfgs.load("user://settings.cfg") == OK:
		Fx.lang = str(cfgs.get_value("s", "lang", "ko"))
		motion = bool(cfgs.get_value("s", "motion", true))
	var kfont = load("res://fonts/NotoSansKR.ttf")
	if kfont != null:
		ThemeDB.fallback_font = kfont
		var kth := Theme.new()
		kth.default_font = kfont
		if is_inside_tree(): get_tree().root.theme = kth
	for k in ["roar_monk", "roar_knight", "roar_ranger", "roar_cleric", "roar_wizard", "boom", "whistle", "hit", "whoosh", "thump", "curse", "note", "punch", "slash", "stab", "fireball", "harp", "crack", "rise", "crasher", "assassin", "warcry", "vanish", "clang", "thwip", "chime", "zap", "bassboom", "crunch", "bignum", "heavy"]: sounds[k] = Fx.synth(k)
	for jk2 in ["monk", "knight", "ranger", "cleric", "wizard", "bowman"]:
		var sg = load("res://sfx/hit_%s.wav" % jk2)
		if sg is AudioStream: sounds["sig_" + jk2] = sg
	cam = Camera2D.new()
	cam.zoom = Vector2.ONE * CAM_ZOOM
	cam.position = WORLD * 0.5
	cam.limit_left = 0
	cam.limit_top = 0
	cam.limit_right = int(WORLD.x)
	cam.limit_bottom = int(WORLD.y)
	cam.position_smoothing_enabled = false
	add_child(cam)
	var cl := CanvasLayer.new()
	cl.name = "CL"
	hud = Label.new()
	hud.add_theme_constant_override("outline_size",5)
	hud.add_theme_color_override("font_outline_color",Color("132835"))
	hud.position = Vector2(20, 10)
	hud.add_theme_font_size_override("font_size", 22)
	cl.add_child(hud)
	hudc = Control.new()
	hudc.set_anchors_preset(Control.PRESET_FULL_RECT)
	hudc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hudc.draw.connect(_draw_hud)
	cl.add_child(hudc)
	over_box = Control.new()
	over_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var bg := ColorRect.new()
	bg.color = Color(0, 0, 0, 0.6)
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	over_box.add_child(bg)
	var cc := CenterContainer.new()
	cc.set_anchors_preset(Control.PRESET_FULL_RECT)
	over_box.add_child(cc)
	var vb := VBoxContainer.new()
	vb.custom_minimum_size = Vector2(420, 0)
	vb.add_theme_constant_override("separation", 14)
	cc.add_child(vb)
	over_label = Label.new()
	over_label.add_theme_font_size_override("font_size", 32)
	over_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(over_label)
	var b1 := Button.new()
	b1.text = L("Retry this wave")
	b1.add_theme_font_size_override("font_size", 26)
	b1.pressed.connect(retry_wave)
	vb.add_child(b1)
	var b2 := Button.new()
	b2.text = L("Restart from wave 1")
	b2.add_theme_font_size_override("font_size", 26)
	b2.pressed.connect(func(): get_tree().reload_current_scene())
	vb.add_child(b2)
	over_box.visible = false
	cl.add_child(over_box)
	# pause button + overlay
	var pb := Button.new()
	pb.text = L("Pause (P)")
	pb.position = Vector2(1150, 8)
	pb.custom_minimum_size = Vector2(120, 34)
	pb.focus_mode = Control.FOCUS_NONE
	pb.pressed.connect(toggle_pause)
	cl.add_child(pb)
	var svb2 := Button.new()
	svb2.text = L("Save")
	svb2.position = Vector2(1066, 8)
	svb2.custom_minimum_size = Vector2(80, 34)
	svb2.size = Vector2(80, 34)
	svb2.focus_mode = Control.FOCUS_NONE
	svb2.pressed.connect(func():
		if chosen and not over:
			save_game()
			Fx.popup_text(self, player_pos + Vector2(0, -80), "Game saved", Color(0.6, 1.0, 0.7)))
	cl.add_child(svb2)
	card_mode_btn = Button.new()
	card_mode_btn.text = L("Auto Reward Select: Off")
	card_mode_btn.position = Vector2(1112, 158)
	card_mode_btn.custom_minimum_size = Vector2(160, 26)
	card_mode_btn.size = Vector2(160, 26)
	card_mode_btn.add_theme_font_size_override("font_size", 12)
	card_mode_btn.focus_mode = Control.FOCUS_NONE
	card_mode_btn.pressed.connect(cycle_card_mode)
	cl.add_child(card_mode_btn)
	card_mode = (card_mode + 4) % 5
	cycle_card_mode()
	prio_box = VBoxContainer.new()
	prio_hide_btn = Button.new()
	prio_hide_btn.text = L("Hide list")
	prio_hide_btn.position = Vector2(1112, 186)
	prio_hide_btn.custom_minimum_size = Vector2(160, 22)
	prio_hide_btn.size = Vector2(160, 22)
	prio_hide_btn.add_theme_font_size_override("font_size", 12)
	prio_hide_btn.focus_mode = Control.FOCUS_NONE
	prio_hide_btn.visible = false
	prio_hide_btn.pressed.connect(func():
		prio_hidden = not prio_hidden
		build_prio())
	cl.add_child(prio_hide_btn)
	prio_box.position = Vector2(1112, 210)
	prio_box.add_theme_constant_override("separation", 2)
	prio_box.visible = false
	cl.add_child(prio_box)
	speed_label = Label.new()
	speed_label.text = L("SPEED")
	speed_label.position = Vector2(690, 14)
	speed_label.add_theme_font_size_override("font_size", 16)
	speed_label.add_theme_color_override("font_color", Color(1.0, 0.9, 0.4))
	cl.add_child(speed_label)
	for si in 4:
		var sb := Button.new()
		sb.text = L(["x0.8", "x1", "x1.2", "x1.5"][si])
		sb.position = Vector2(756 + si * 58, 8)
		sb.custom_minimum_size = Vector2(54, 34)
		sb.size = Vector2(54, 34)
		sb.focus_mode = Control.FOCUS_NONE
		sb.add_theme_font_size_override("font_size", 16)
		sb.pressed.connect(set_speed.bind([0.8, 1.0, 1.2, 1.5][si]))
		cl.add_child(sb)
		speed_btns.append(sb)
	set_speed(clampf(Fx.base_speed, 0.8, 1.5) if Fx.base_speed > 0.0 else 1.0)
	pause_box = Control.new()
	pause_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var pbg := ColorRect.new()
	pbg.color = Color(0, 0, 0, 0.6)
	pbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	pause_box.add_child(pbg)
	var pcc := CenterContainer.new()
	pcc.set_anchors_preset(Control.PRESET_FULL_RECT)
	pause_box.add_child(pcc)
	var pvb := VBoxContainer.new()
	pvb.custom_minimum_size = Vector2(440, 0)
	pvb.add_theme_constant_override("separation", 14)
	pcc.add_child(pvb)
	var logo := Control.new()
	logo.custom_minimum_size = Vector2(440, 150)
	logo.draw.connect(draw_logo.bind(logo))
	pvb.add_child(logo)
	var pl := Label.new()
	pl.text = L("Paused")
	pl.add_theme_font_size_override("font_size", 40)
	pl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pvb.add_child(pl)
	var pr := Button.new()
	pr.text = L("Resume")
	pr.add_theme_font_size_override("font_size", 26)
	pr.pressed.connect(toggle_pause)
	pvb.add_child(pr)
	save_edit = LineEdit.new()
	save_edit.placeholder_text = L("Save name (optional)")
	save_edit.custom_minimum_size = Vector2(320, 36)
	pvb.add_child(save_edit)
	var psv := Button.new()
	psv.text = L("Save game")
	psv.add_theme_font_size_override("font_size", 22)
	psv.pressed.connect(func():
		var nm := save_edit.text.strip_edges()
		save_game(false, nm if nm != "" else slot_name + L(" (manual)")))
	pvb.add_child(psv)
	var pq := Button.new()
	pq.text = L("Change hero (back to start)")
	pq.add_theme_font_size_override("font_size", 22)
	pq.pressed.connect(func(): get_tree().reload_current_scene())
	pvb.add_child(pq)
	var prw := Button.new()
	prw.text = L("Restart this wave")
	prw.add_theme_font_size_override("font_size", 22)
	prw.pressed.connect(restart_wave_from_pause)
	pvb.add_child(prw)
	var plang := Button.new()
	plang.text = "Language: 한국어 / English"
	plang.add_theme_font_size_override("font_size", 22)
	plang.pressed.connect(switch_lang)
	pvb.add_child(plang)
	pause_box.visible = false
	cl.add_child(pause_box)
	auto_btn = Button.new()
	auto_btn.text = L("Auto: ON (V)")
	auto_btn.position = Vector2(340, 8)
	auto_btn.custom_minimum_size = Vector2(120, 34)
	auto_btn.focus_mode = Control.FOCUS_NONE
	auto_btn.pressed.connect(toggle_auto)
	cl.add_child(auto_btn)
	slot_btn = Button.new()
	slot_btn.text = L("SLOT (Y)")
	slot_btn.position = Vector2(20, 375)
	slot_btn.custom_minimum_size = Vector2(160, 40)
	slot_btn.focus_mode = Control.FOCUS_NONE
	slot_btn.add_theme_font_size_override("font_size", 20)
	slot_btn.visible = false
	slot_btn.pressed.connect(spin_slot)
	cl.add_child(slot_btn)
	sound_btn = Button.new()
	sound_btn.text = L("Sound: ON")
	sound_btn.position = Vector2(465, 8)
	sound_btn.custom_minimum_size = Vector2(100, 34)
	sound_btn.size = Vector2(100, 34)
	sound_btn.focus_mode = Control.FOCUS_NONE
	sound_btn.pressed.connect(toggle_sound)
	cl.add_child(sound_btn)
	var sb := Button.new()
	sb.text = L("Shop (B)")
	sb.position = Vector2(570, 8)
	sb.custom_minimum_size = Vector2(110, 34)
	sb.focus_mode = Control.FOCUS_NONE
	sb.pressed.connect(toggle_shop)
	cl.add_child(sb)
	shop_box = Control.new()
	shop_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var shbg := ColorRect.new()
	shbg.color = Color(0, 0, 0, 0.8)
	shbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	shop_box.add_child(shbg)
	var shc := CenterContainer.new()
	shc.set_anchors_preset(Control.PRESET_FULL_RECT)
	shop_box.add_child(shc)
	var panel := PanelContainer.new()
	var sbx := StyleBoxFlat.new()
	sbx.bg_color = Color(0.07, 0.08, 0.12, 1.0)
	sbx.border_color = Color(0.85, 0.7, 0.3)
	sbx.set_border_width_all(3)
	sbx.set_content_margin_all(16)
	panel.add_theme_stylebox_override("panel", sbx)
	shc.add_child(panel)
	shop_list = VBoxContainer.new()
	shop_list.custom_minimum_size = Vector2(900, 560)
	shop_list.add_theme_constant_override("separation", 10)
	panel.add_child(shop_list)
	shop_box.visible = false
	cl.add_child(shop_box)
	equip_box = Control.new()
	equip_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var ebg := ColorRect.new()
	ebg.color = Color(0, 0, 0, 0.8)
	ebg.set_anchors_preset(Control.PRESET_FULL_RECT)
	equip_box.add_child(ebg)
	var ecc := CenterContainer.new()
	ecc.set_anchors_preset(Control.PRESET_FULL_RECT)
	equip_box.add_child(ecc)
	var epanel := PanelContainer.new()
	var esb := StyleBoxFlat.new()
	esb.bg_color = Color(0.07, 0.08, 0.12, 1.0)
	esb.border_color = Color(0.6, 0.8, 1.0)
	esb.set_border_width_all(3)
	esb.set_content_margin_all(16)
	epanel.add_theme_stylebox_override("panel", esb)
	ecc.add_child(epanel)
	equip_list = VBoxContainer.new()
	equip_list.custom_minimum_size = Vector2(990, 0)
	equip_list.add_theme_constant_override("separation", 10)
	epanel.add_child(equip_list)
	equip_box.visible = false
	cl.add_child(equip_box)
	var eqb := Button.new()
	eqb.text = L("Equipment (I)")
	eqb.position = Vector2(20, 236)
	eqb.custom_minimum_size = Vector2(140, 30)
	eqb.size = Vector2(140, 30)
	eqb.focus_mode = Control.FOCUS_NONE
	eqb.pressed.connect(toggle_equip)
	cl.add_child(eqb)
	side_btns.append(eqb)
	var kbtn := Button.new()
	kbtn.text = L("★ Castle Upgrade")
	kbtn.position = Vector2(20, 272)
	kbtn.custom_minimum_size = Vector2(160, 30)
	kbtn.size = Vector2(160, 30)
	kbtn.focus_mode = Control.FOCUS_NONE
	kbtn.add_theme_color_override("font_color", Color(1.0, 0.88, 0.4))
	kbtn.pressed.connect(open_keep)
	cl.add_child(kbtn)
	side_btns.append(kbtn)
	keep_auto_btn = Button.new()
	keep_auto_btn.text = L("Auto Upgrade: OFF")
	keep_auto_btn.position = Vector2(20, 306)
	keep_auto_btn.custom_minimum_size = Vector2(160, 28)
	keep_auto_btn.size = Vector2(160, 28)
	keep_auto_btn.focus_mode = Control.FOCUS_NONE
	keep_auto_btn.pressed.connect(toggle_keep_auto)
	cl.add_child(keep_auto_btn)
	side_btns.append(keep_auto_btn)
	stance_button = Button.new()
	stance_button.position = Vector2(20, 339)
	stance_button.custom_minimum_size = Vector2(160, 28)
	stance_button.focus_mode = Control.FOCUS_NONE
	stance_button.pressed.connect(switch_stance)
	stance_button.hide()
	cl.add_child(stance_button)
	refresh_stance()
	keep_badge = Label.new()
	keep_badge.text = "!"
	keep_badge.position = Vector2(150, 262)
	keep_badge.size = Vector2(24, 24)
	keep_badge.custom_minimum_size = Vector2(24, 24)
	keep_badge.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	keep_badge.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	keep_badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	keep_badge.add_theme_font_size_override("font_size", 16)
	var kbs := StyleBoxFlat.new()
	kbs.bg_color = Color(1.0, 0.25, 0.25)
	kbs.set_corner_radius_all(12)
	kbs.set_border_width_all(2)
	kbs.border_color = Color(1, 1, 1)
	keep_badge.add_theme_stylebox_override("normal", kbs)
	keep_badge.visible = false
	cl.add_child(keep_badge)
	keep_box = Control.new()
	keep_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var kbg := ColorRect.new()
	kbg.color = Color(0, 0, 0, 0.7)
	kbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	keep_box.add_child(kbg)
	var kcc := CenterContainer.new()
	kcc.set_anchors_preset(Control.PRESET_FULL_RECT)
	keep_box.add_child(kcc)
	var kp := PanelContainer.new()
	var ksb := StyleBoxFlat.new()
	ksb.bg_color = Color(0.09, 0.08, 0.05, 1.0)
	ksb.border_color = Color(1.0, 0.85, 0.35)
	ksb.set_border_width_all(3)
	ksb.set_content_margin_all(24)
	kp.add_theme_stylebox_override("panel", ksb)
	kcc.add_child(kp)
	var kv := VBoxContainer.new()
	kv.custom_minimum_size = Vector2(620, 0)
	kv.add_theme_constant_override("separation", 14)
	kp.add_child(kv)
	keep_pv = HBoxContainer.new()
	keep_pv.alignment = BoxContainer.ALIGNMENT_CENTER
	kv.add_child(keep_pv)
	keep_lbl = Label.new()
	keep_lbl.add_theme_font_size_override("font_size", 22)
	keep_lbl.add_theme_color_override("font_color", Color(1.0, 0.9, 0.5))
	kv.add_child(keep_lbl)
	var kh := HBoxContainer.new()
	kh.add_theme_constant_override("separation", 12)
	kv.add_child(kh)
	var kyes := Button.new()
	kyes.text = L("Upgrade!")
	kyes.custom_minimum_size = Vector2(200, 44)
	kyes.focus_mode = Control.FOCUS_NONE
	kyes.pressed.connect(keep_answer.bind(true))
	kh.add_child(kyes)
	keep_max_btn = Button.new()
	keep_max_btn.text = L("Enhance MAX")
	keep_max_btn.custom_minimum_size = Vector2(180, 44)
	keep_max_btn.focus_mode = Control.FOCUS_NONE
	keep_max_btn.pressed.connect(keep_max)
	kh.add_child(keep_max_btn)
	var kno := Button.new()
	kno.text = L("Close")
	kno.custom_minimum_size = Vector2(200, 44)
	kno.focus_mode = Control.FOCUS_NONE
	kno.pressed.connect(keep_answer.bind(false))
	kh.add_child(kno)
	keep_box.visible = false
	cl.add_child(keep_box)
	help_box = Control.new()
	help_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var hbg := ColorRect.new()
	hbg.color = Color(0, 0, 0, 0.8)
	hbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	help_box.add_child(hbg)
	var hcc := CenterContainer.new()
	hcc.set_anchors_preset(Control.PRESET_FULL_RECT)
	help_box.add_child(hcc)
	var hpanel := PanelContainer.new()
	var hsb := StyleBoxFlat.new()
	hsb.bg_color = Color(0.07, 0.08, 0.12, 1.0)
	hsb.border_color = Color(0.6, 0.8, 1.0)
	hsb.set_border_width_all(3)
	hsb.set_content_margin_all(20)
	hpanel.add_theme_stylebox_override("panel", hsb)
	hcc.add_child(hpanel)
	var hv := VBoxContainer.new()
	hv.custom_minimum_size = Vector2(620, 0)
	hv.add_theme_constant_override("separation", 8)
	hpanel.add_child(hv)
	var htxt := Label.new()
	htxt.text = L("HOW TO PLAY\n\nMove: W A S D\nAttack: Space (hold)\nSkills: Q  E  R  F  (Z X unlock later) - or click the icon\nItems: 1 - 5\nEquipment: I      Shop: B      Auto: V      Sound: M\n\nGoal: protect the lantern keep.\nMonsters can't pass the blue barrier until it breaks.\nKill monsters for XP and gold, pick a reward card\nafter each wave, and spend gold in the Shop.")
	htxt.add_theme_font_size_override("font_size", 20)
	hv.add_child(htxt)
	var shake_option := CheckButton.new()
	shake_option.text = "카메라 흔들림" if Fx.lang == "ko" else "Camera shake"
	shake_option.button_pressed = motion
	shake_option.focus_mode = Control.FOCUS_NONE
	shake_option.toggled.connect(func(enabled: bool):
		motion = enabled
		camera_motion(0.0)
		save_preferences())
	hv.add_child(shake_option)
	var hclose := Button.new()
	hclose.text = L("Close (H)")
	hclose.custom_minimum_size = Vector2(0, 40)
	hclose.focus_mode = Control.FOCUS_NONE
	hclose.pressed.connect(toggle_help)
	hv.add_child(hclose)
	help_box.visible = false
	cl.add_child(help_box)
	var hb := Button.new()
	hb.text = L("?")
	hb.position = Vector2(170, 236)
	hb.custom_minimum_size = Vector2(34, 30)
	hb.size = Vector2(34, 30)
	hb.focus_mode = Control.FOCUS_NONE
	hb.pressed.connect(toggle_help)
	cl.add_child(hb)
	# hero select
	select_box = Control.new()
	select_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var sbg := ColorRect.new()
	sbg.color = Color(0.03, 0.03, 0.06, 0.95)
	sbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	select_box.add_child(sbg)
	var scc := CenterContainer.new()
	scc.set_anchors_preset(Control.PRESET_FULL_RECT)
	select_box.add_child(scc)
	var svb := VBoxContainer.new()
	svb.add_theme_constant_override("separation", 24)
	scc.add_child(svb)
	var st := Label.new()
	var ttl := Label.new()
	ttl.text = L("SIEGE: Endless Waves")
	ttl.add_theme_font_size_override("font_size", 64)
	ttl.add_theme_color_override("font_color", Color(1.0, 0.85, 0.35))
	ttl.add_theme_color_override("font_outline_color", Color(0.3, 0.1, 0.05))
	ttl.add_theme_constant_override("outline_size", 10)
	ttl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	svb.add_child(ttl)
	st.text = L("Choose your hero")
	var slang := Button.new()
	slang.text = "Language: 한국어 / English"
	slang.pressed.connect(switch_lang)
	svb.add_child(slang)
	st.add_theme_font_size_override("font_size", 42)
	st.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	svb.add_child(st)
	var slatest := slot_list()
	if not slatest.is_empty():
		var cbtn := Button.new()
		var ls: Dictionary = slatest[0]
		cbtn.text = L(L("CONTINUE   %s  Lv %d  Wave %d") % [L(JOBS[ls.job].name) if JOBS.has(ls.job) else ls.job, ls.level, ls.wave])
		cbtn.add_theme_font_size_override("font_size", 28)
		cbtn.modulate = Color(1.0, 0.9, 0.4)
		cbtn.pressed.connect(load_game.bind(str(ls.path)))
		svb.add_child(cbtn)
	var srow := HBoxContainer.new()
	srow.add_theme_constant_override("separation", 14)
	svb.add_child(srow)
	for jk in ["knight", "bowman", "wizard"]:
		var jb := Button.new()
		jb.text = L("%s\n\n%s" % [L(JOBS[jk].name), L(JOBS[jk].desc)]) + "\n\n" + L("Character Lv %d") % char_lv_of(int(ck.get(jk, 0)))
		jb.custom_minimum_size = Vector2(190, 190)
		jb.add_theme_font_size_override("font_size", 18)
		jb.pressed.connect(start_job.bind(jk))
		srow.add_child(jb)
	var lbtn := Button.new()
	lbtn.text = L("Load game")
	lbtn.add_theme_font_size_override("font_size", 24)
	lbtn.pressed.connect(func():
		load_panel.visible = true
		build_load_list())
	svb.add_child(lbtn)
	var cbtn2 := Button.new()
	cbtn2.text = "사운드·이펙트 번호표 / 스킬 이펙트 확인"
	cbtn2.add_theme_font_size_override("font_size", 18)
	cbtn2.pressed.connect(open_catalog)
	svb.add_child(cbtn2)
	cl.add_child(select_box)
	# the save list is its own full-screen panel so it always fits the window and scrolls (12-14: it used to hang off the bottom of the hero screen)
	load_panel = Control.new()
	load_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	load_panel.visible = false
	var lbg := ColorRect.new()
	lbg.color = Color(0.03, 0.03, 0.06, 0.96)
	lbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	load_panel.add_child(lbg)
	var lcc := CenterContainer.new()
	lcc.set_anchors_preset(Control.PRESET_FULL_RECT)
	load_panel.add_child(lcc)
	var lvb := VBoxContainer.new()
	lvb.add_theme_constant_override("separation", 14)
	lcc.add_child(lvb)
	var ltitle := Label.new()
	ltitle.text = L("Load game")
	ltitle.add_theme_font_size_override("font_size", 30)
	ltitle.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lvb.add_child(ltitle)
	load_scroll = ScrollContainer.new()
	load_scroll.custom_minimum_size = Vector2(820, 470)
	load_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	load_list = VBoxContainer.new()
	load_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	load_scroll.add_child(load_list)
	lvb.add_child(load_scroll)
	var lclose := Button.new()
	lclose.text = L("Close")
	lclose.add_theme_font_size_override("font_size", 22)
	lclose.pressed.connect(func(): load_panel.visible = false)
	lvb.add_child(lclose)
	cl.add_child(load_panel)
	# reward cards
	card_box = Control.new()
	card_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var cbg := ColorRect.new()
	cbg.color = Color(0, 0, 0, 0.7)
	cbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	card_box.add_child(cbg)
	var ccc := CenterContainer.new()
	ccc.set_anchors_preset(Control.PRESET_FULL_RECT)
	card_box.add_child(ccc)
	var cvb := VBoxContainer.new()
	cvb.add_theme_constant_override("separation", 24)
	ccc.add_child(cvb)
	var ct := Label.new()
	card_title = ct
	ct.text = L("Level up! Pick a reward")
	ct.add_theme_font_size_override("font_size", 38)
	ct.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	cvb.add_child(ct)
	card_row = HBoxContainer.new()
	card_row.add_theme_constant_override("separation", 20)
	cvb.add_child(card_row)
	reroll_btn = Button.new()
	reroll_btn.add_theme_font_size_override("font_size", 22)
	reroll_btn.custom_minimum_size = Vector2(260, 48)
	reroll_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	reroll_btn.pressed.connect(reroll_cards)
	cvb.add_child(reroll_btn)
	card_box.visible = false
	cl.add_child(card_box)
	add_child(cl)

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo and (event.keycode == KEY_P or event.keycode == KEY_ESCAPE):
		toggle_pause()

func refresh_stance() -> void:
	stance_button.text = (("회랑검" if court.bend else "관통검") if Fx.lang=="ko" else ("Bend" if court.bend else "Pierce")) + "  [F8]"
	stance_button.tooltip_text = "검호 3타가 용문에서 꺾이거나 정면을 관통합니다." if Fx.lang=="ko" else "Third hit turns at the seal or pierces straight ahead."

func switch_stance() -> void:
	if job != "knight" or choosing or paused or over: return
	court.bend = not court.bend
	refresh_stance()

func camera_motion(delta: float) -> void:
	shake = move_toward(clampf(shake,0.0,16.0),0.0,55.0*delta) if motion else 0.0
	cam_punch = move_toward(minf(cam_punch,0.045),0.0,0.5*delta) if motion else 0.0
	var clock := Time.get_ticks_msec()*0.001
	# Presentation never consumes gameplay RNG. HUD lives on its own CanvasLayer.
	cam.offset = Vector2(sin(clock*117.0),cos(clock*151.0))*pow(shake/16.0,2)*4.0 + cam_shift if motion else Vector2.ZERO
	cam.zoom = Vector2.ONE*(CAM_ZOOM+cam_punch*0.5)

func request_skill(id: int) -> void:
	if not chosen or over or choosing or paused or catalog_on: return
	pending_skill = -1
	var wait: float = ult_cd if id==7 else cds[id]
	if wait > 0.0:
		if wait <= BUFFER + 0.000001: pending_skill = id
		return
	if id==7: use_ult()
	elif id==4: use_sub()
	elif id>=5: use_adv(id-5)
	else: use_skill(id)

func flush_skill() -> void:
	if choosing or paused or over or catalog_on or not chosen:
		pending_skill = -1
	elif pending_skill >= 0:
		var wait: float = ult_cd if pending_skill==7 else cds[pending_skill]
		if wait <= 0.0: request_skill(pending_skill)
		elif wait > BUFFER + 0.000001: pending_skill = -1

func click_skill(mp: Vector2) -> void:
	if Rect2(ULT_POS - Vector2(32, 32), Vector2(64, 64)).has_point(mp):
		request_skill(7)
		return
	if Rect2(ULT_POS + Vector2(-32, -58), Vector2(64, 20)).has_point(mp):
		ult_on = not ult_on
		return
	if Rect2(ULT_POS + Vector2(-64, -84), Vector2(96, 22)).has_point(mp):
		toggle_passive()
		return
	for si3 in 5:
		if Rect2(20 + si3 * 34, 108, 32, 32).has_point(mp):
			use_slot(si3)
			return
	for i in 4:
		if Rect2(Vector2(868 + i * 72 - 32, 664 - 32), Vector2(64, 64)).has_point(mp):
			request_skill(slot_order()[i])
			return
		if i < 2 and Rect2(Vector2(868 + (4 + i) * 72 - 32, 664 - 32), Vector2(64, 64)).has_point(mp):
			request_skill(5+i)
			return
	if rank >= 1 and sub_job != "" and Rect2(Vector2(796 - 32, 664 - 32), Vector2(64, 64)).has_point(mp):
		request_skill(4)

func touch_input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		touch_seen = true
		var p: Vector2 = event.position
		if event.pressed:
			if p.distance_to(ATK_BTN) < 70.0 and atk_touch_id < 0:
				atk_touch_id = event.index
			elif p.distance_to(AUTOATK_BTN) < 44.0:
				atk_auto = not atk_auto
			elif p.x < 520.0 and p.y > 300.0 and stick_id < 0:
				stick_id = event.index
				stick_o = p
				stick_v = Vector2.ZERO
			elif event.index > 0:
				click_skill(hudc.get_local_mouse_position() if false else p)
		else:
			if event.index == stick_id:
				stick_id = -1
				stick_v = Vector2.ZERO
			if event.index == atk_touch_id: atk_touch_id = -1
	elif event is InputEventScreenDrag and event.index == stick_id:
		var d: Vector2 = event.position - stick_o
		if d.length() > 90.0: stick_o = event.position - d.normalized() * 90.0
		stick_v = (event.position - stick_o) / 90.0
		stick_v = stick_v.limit_length(1.0)

func _input(event: InputEvent) -> void:
	if save_edit != null and save_edit.has_focus(): return
	if chosen and not over and not choosing and not paused: touch_input(event)
	elif event is InputEventScreenTouch and not event.pressed:
		if event.index == stick_id:
			stick_id = -1
			stick_v = Vector2.ZERO
		if event.index == atk_touch_id: atk_touch_id = -1
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT and chosen and not over and not paused and not choosing and not shop_open:
		click_skill(hudc.get_local_mouse_position())
	if event is InputEventKey and event.pressed and not event.echo and chosen and not over:
		if card_box.visible:
			if event.keycode == KEY_Q: pick_card(0)
			elif event.keycode == KEY_W: pick_card(1)
			elif event.keycode == KEY_E: pick_card(2)
			elif event.keycode == KEY_R: reroll_cards()
			return
		if event.keycode == KEY_F9: Fx.base_skin = not Fx.base_skin
		if event.keycode == KEY_V: toggle_auto()
		if event.keycode == KEY_Y: spin_slot()
		if event.keycode == KEY_F8: switch_stance()
		var skill_key := MANUAL_KEYS.find(event.keycode)
		if skill_key >= 0: request_skill(slot_order()[skill_key] if skill_key<4 else skill_key)
		if event.keycode == KEY_G: toggle_passive()
		if event.keycode == KEY_M: toggle_sound()
		if event.keycode == KEY_B: toggle_shop()
		if event.keycode == KEY_H: toggle_help()
		if event.keycode == KEY_I: toggle_equip()
		elif event.keycode >= KEY_1 and event.keycode <= KEY_5 and not shop_open and not equip_open: use_slot(event.keycode - KEY_1)

const CatalogUI := preload("res://scripts/catalog.gd")
func open_catalog() -> void:
	if chosen: return
	start_job("wizard")
	catalog_on = true
	auto_on = false
	if bgm != null: bgm.stop()
	if heart != null: heart.stop()
	cat = CatalogUI.new()
	cat.m = self
	get_node("CL").add_child(cat)
	cat.open()

func toggle_keep_auto() -> void:
	keep_auto = not keep_auto
	if keep_auto_btn != null:
		keep_auto_btn.text = L("Auto Upgrade: %s") % (L("ON") if keep_auto else L("OFF"))
		keep_auto_btn.add_theme_color_override("font_color", Color(0.5, 1.0, 0.6) if keep_auto else Color.WHITE)

func spin_slot() -> void:
	if not slot_ready or over or not chosen: return
	slot_ready = false
	if slot_btn != null: slot_btn.visible = false
	sfx("rise", 0.0, 1.4)
	if randf() < 0.001:
		drop_gear(true, player_pos + Vector2(0, -40))
		Fx.popup_text(self, player_pos + Vector2(0, -110), L("JACKPOT!"), Color(1.0, 0.85, 0.3))
		cam_punch = maxf(cam_punch, 0.12)
		add_ring(player_pos, Color(1.0, 0.85, 0.3), 320.0, 0.8)
		return
	var keys: Array = ["potion", "potion", "bomb", "haste", "shield", "freeze", "elixir", "mega"]
	var k: String = keys[randi() % keys.size()]
	if inv_can_add(k):
		inv.append(k)
		Fx.popup_text(self, player_pos + Vector2(0, -80), "SLOT: " + str(L(SHOP_ITEMS[k][0])).split(" (")[0], Color(0.6, 1.0, 0.8))
	else:
		var g2: int = int(SHOP_ITEMS[k][1]) / 2
		gold += g2
		Fx.popup_text(self, player_pos + Vector2(0, -80), L("Inventory full: +%dg") % g2, Color(1.0, 0.85, 0.3))
	add_ring(player_pos, Color(0.6, 1.0, 0.8), 140.0, 0.4)

func toggle_auto() -> void:
	auto_on = not auto_on
	if auto_btn != null: auto_btn.text = L("Auto: %s (V)") % (L("ON") if auto_on else L("OFF"))

const AUTO_R := 290.0
var patrol_dir := 1.0
var patrol_t := 3.0

func auto_orbit(delta: float) -> Vector2:
	# nothing right in front: circle the castle, clockwise or counter-clockwise at random, drifting a little past the blue ring
	patrol_t -= delta
	if patrol_t <= 0.0:
		patrol_t = randf_range(3.0, 7.0)
		patrol_dir = 1.0 if randf() < 0.5 else -1.0
	var rv: Vector2 = player_pos - lantern_pos
	if rv.length() < 1.0: rv = Vector2.RIGHT
	var tang := Vector2(-rv.y, rv.x).normalized() * patrol_dir
	var want := AUTO_R * 0.95 + 40.0 * sin(Time.get_ticks_msec() * 0.0007)
	var radial := rv.normalized() * clampf((want - rv.length()) / 60.0, -1.0, 1.0)
	return (tang + radial).normalized()
const CAM_ZOOM := 0.5818  # 1280/2200: whole map visible, fixed camera
var card_t := 0.0
var chest_tween: Tween
var chest_tier := 0  # 0 common 1 rare 2 hero 3 legend (the lantern chest that holds the cards)
var reroll_left := 3
var reroll_act := -1
var reroll_btn: Button
const CHEST_NAMES := ["Common", "Rare", "Hero", "Legend"]
const CHEST_COL := [Color(0.95, 0.95, 1.0), Color(0.45, 0.7, 1.0), Color(0.75, 0.5, 1.0), Color(1.0, 0.82, 0.3)]
const CHEST_MULT := [1.0, 1.25, 1.6, 2.2]
var card_title: Label

func enemy_in_reach() -> bool:
	for e in enemies:
		if not e.dead and e.position.distance_to(player_pos) < ATTACK_RANGE + 40.0: return true
	return false

func nearest_enemy(zone := false):
	# zone=true (auto-hunt): enemies hitting the castle come first, then the nearest one anywhere on the map
	var best = null
	var bd := 1e9
	if zone:
		var cd := 1e9
		for e in enemies:
			if e.dead: continue
			var dl: float = e.position.distance_to(lantern_pos)
			if dl <= BARRIER_R + 90.0 and dl < cd:
				cd = dl
				best = e
		if best != null: return best
	for e in enemies:
		if e.dead: continue
		var d: float = e.position.distance_to(player_pos)
		if d < bd:
			bd = d
			best = e
	return best

func inv_cap() -> int:
	return 5

func inv_kinds() -> Array:
	var out: Array = []
	for k in inv:
		if not out.has(k): out.append(k)
	return out

func inv_can_add(k: String) -> bool:
	return inv.has(k) or inv_kinds().size() < inv_cap()

func inv_count(k: String) -> int:
	var n := 0
	for x in inv:
		if x == k: n += 1
	return n

func use_slot(si: int) -> void:
	var ks := inv_kinds()
	if si < ks.size(): use_item(inv.find(ks[si]))

func weapon_tier() -> int:
	return weapon_lv

var passive_on := false
const PASSIVE_NAMES := {"monk": "Asura Mode", "knight": "Crusher Mode", "ranger": "Berserker Mode", "bowman": "Hawkeye Mode", "cleric": "Hymn Mode", "wizard": "Starburst Mode"}
const PASSIVE_DESC := {"monk": "Attack speed x1.5, damage x1.1, damage taken x1.25, lose 2% HP per second", "knight": "Damage x2, damage taken x1.5, lose 5% HP per second", "ranger": "Damage x1.6, crit +25%, attack speed x1.4, damage taken x1.5, lose 3% HP per second", "bowman": "Damage x1.5, crit +20%, attack speed x1.3, damage taken x1.3", "cleric": "Castle regen 2%/s, you regen 1%/s, damage taken x0.8, damage x0.8", "wizard": "Skill damage x1.9, cooldowns x1.3, damage taken x1.3"}

func passive_taken() -> float:
	if not passive_on: return 1.0
	match job:
		"knight", "ranger": return 1.5
		"monk": return 1.25
		"wizard", "bowman": return 1.3
		"cleric": return 0.8
	return 1.0

func toggle_passive() -> void:
	if not chosen or over: return
	passive_on = not passive_on
	refresh_power()
	Fx.popup_text(self, player_pos + Vector2(0, -70), L(str(PASSIVE_NAMES[job])) + (L(" ON") if passive_on else L(" OFF")), Color(1.0, 0.8, 0.4))
	add_ring(player_pos, JOBS[job].col, 90.0, 0.35)
	sfx("rise", 0.0, 1.5 if passive_on else 0.8)

func refresh_power() -> void:
	Fx.power = fx_power()
	# main stat drives damage (3%/pt); monk also gets STR at 0.8x
	var main_pow: float = 0.03 * float(stats[MAIN_STAT[job]])
	if job == "monk": main_pow += 0.03 * 0.8 * float(stats.str)
	Fx.dmg_mult = (1.0 + 0.2 * weapon_tier() + [0.0, 0.25, 0.75, 1.5, 2.5][rank] + main_pow) * (1.0 + 0.05 * float(weapon_enh))
	Fx.dmg_mult *= pow(1.0 + Data.CARD_POW / 100.0, float(card_pow_n))
	Fx.dmg_mult *= 1.0 + Data.EARLY_BONUS * exp(-float(maxi(wave, 1) - 1) / 6.0)
	if job == "cleric" and song == 0: Fx.dmg_mult *= 1.2
	Fx.crit_chance = minf(0.8, (0.30 if job == "ranger" else (0.2 if job == "bowman" else 0.05)) + 0.005 * stats.dex)
	Fx.dmg_mult += 0.01 * keep_tot
	Fx.dmg_mult *= 1.0 + 0.02 * float(char_lv() - 1)
	if job == "ranger": Fx.dmg_mult *= 1.12
	Fx.int_mult = 1.0 + main_pow + 0.015 * stats.int + 0.01 * keep_tot
	if passive_on:
		match job:
			"knight": Fx.dmg_mult *= 2.0
			"monk": Fx.dmg_mult *= 1.1
			"ranger":
				Fx.crit_chance = minf(0.9, Fx.crit_chance + 0.25)
				Fx.dmg_mult *= 1.6
			"cleric": Fx.dmg_mult *= 0.8
			"bowman":
				Fx.crit_chance = minf(0.9, Fx.crit_chance + 0.2)
				Fx.dmg_mult *= 1.5
			"wizard": Fx.int_mult *= 1.9
	player_max = int((100 + 30 * level + 8 * stats.con + 100 * rank) * (1.5 if job == "ranger" else 1.0) * (1.0 + 0.03 * float(char_lv() - 1)) * pow(1.03, minf(float(level), 150.0)) * (1.0 + 0.2 * float(earrings)))

func toggle_shop() -> void:
	if not chosen or over: return
	if shop_open:
		shop_open = false
		shop_box.visible = false
		if not card_box.visible: choosing = false
	else:
		if choosing or paused: return
		shop_open = true
		choosing = true
		shop_box.visible = true
		build_shop()

var help_box: Control
var help_open := false

func toggle_help() -> void:
	if not chosen or over: return
	if help_open:
		help_open = false
		help_box.visible = false
		if not card_box.visible and not shop_open and not equip_open: choosing = false
	else:
		if choosing or paused: return
		help_open = true
		choosing = true
		help_box.visible = true

func toggle_equip() -> void:
	if not chosen or over: return
	if equip_open:
		equip_open = false
		equip_box.visible = false
		if not card_box.visible and not shop_open: choosing = false
	else:
		if choosing or paused: return
		equip_open = true
		choosing = true
		equip_box.visible = true
		build_equip()

var bag: Array = []
var equip_sel := "Weapon"
const BAG_CAP := 24
const SLOT_ORDER := ["Weapon", "Helm", "Armor", "Gloves", "Boots", "Cape", "Belt", "Ring", "Earring", "Necklace", "Crown", "Tabard", "Anklet", "Bracelet", "Earring 2", "Ring 2"]

func slot_type(k: String) -> String:
	return k.replace(" 2", "")

func slot_keys(t: String) -> Array:
	if t == "Ring": return ["Ring", "Ring 2"]
	if t == "Earring": return ["Earring", "Earring 2"]
	return [t]

# the 40 pieces sold in the Armory tab: [type, tier name, required level]
func armory() -> Array:
	var out: Array = []
	var tiers := [["Bronze", 10], ["Steel", 30], ["Mythril", 60]]
	for t in ["Helm", "Armor", "Gloves", "Boots", "Cape", "Belt", "Crown", "Tabard", "Necklace", "Bracelet", "Anklet", "Ring", "Earring"]:
		for tr in tiers: out.append([t, tr[0], tr[1]])
	out.append(["Ring", "Dragon", 100])
	return out

func armory_stat(req: int) -> int:
	return int(8.0 * (1.0 + 0.15 * float(req) / 0.8))

func armory_price(req: int) -> int:
	return armory_stat(req) * 10


func sell_price(g: Dictionary) -> int:
	return int((int(g.atk) + int(g.mag)) * (6 if g.epic else 2))

func gear_col(g: Dictionary) -> Color:
	return Color(0.8, 0.4, 1.0) if g.epic else Color(0.4, 0.7, 1.0)

func pick_slot(sl: String) -> void:
	equip_sel = sl
	build_equip()

func equip_from_bag(i: int) -> void:
	if i >= bag.size(): return
	var g: Dictionary = bag[i]
	if level < int(g.get("req", 1)):
		Fx.popup_text(self, player_pos + Vector2(0, -60), L("Needs level %d") % int(g.req), Color(1.0, 0.5, 0.4))
		return
	var slot: String = equip_sel if slot_type(equip_sel) == str(g.slot) else str(slot_keys(str(g.slot))[0])
	var old: Dictionary = gear.get(slot, {})
	if not old.is_empty():
		atk_bonus -= int(old.atk)
		mag_bonus -= int(old.mag)
		bag[i] = old
	else:
		bag.remove_at(i)
	gear[slot] = g
	atk_bonus += int(g.atk)
	power_up_fx("ATK +%d" % int(g.atk), gear_col(g), bool(g.epic))
	mag_bonus += int(g.mag)
	sfx("rise", 0.0, 1.1)
	build_equip()

func sell_bag(i: int) -> void:
	if i >= bag.size(): return
	gold += sell_price(bag[i])
	bag.remove_at(i)
	sfx("note", -4.0, 1.2)
	build_equip()

func gear_enh_cost(g: Dictionary) -> int:
	return int((40.0 + 0.5 * gear_score(g)) * pow(1.2, int(g.get("enh", 0))) * (1.0 + 0.04 * wave))

func enhance_gear(slot: String) -> void:
	if not gear.has(slot): return
	var g: Dictionary = gear[slot]
	var c := gear_enh_cost(g)
	if int(g.get("enh", 0)) >= 3 + level:
		Fx.popup_text(self, player_pos + Vector2(0, -60), L("Raise your level to enhance more"), Color(1.0, 0.5, 0.4))
		return
	if gold < c: return
	gold -= c
	var da := maxi(1, int(float(g.get("ba", g.atk)) * 0.12))
	var dm := maxi(1, int(float(g.get("bm", g.mag)) * 0.12))
	g.atk = int(g.atk) + da
	g.mag = int(g.mag) + dm
	g.enh = int(g.get("enh", 0)) + 1
	atk_bonus += da
	mag_bonus += dm
	var col := gear_col(g)
	power_up_fx("%s +%d" % [L("Enhanced"), int(g.enh)], col, int(g.enh) % 5 == 0)
	add_ring(player_pos, col, 90.0 + 12.0 * minf(float(g.enh), 20.0), 0.4)
	build_equip()

func sell_equipped(slot: String) -> void:
	if not gear.has(slot): return
	var g: Dictionary = gear[slot]
	gold += sell_price(g)
	atk_bonus -= int(g.atk)
	mag_bonus -= int(g.mag)
	gear.erase(slot)
	sfx("note", -4.0, 1.2)
	build_equip()

func auto_equip_best() -> int:
	# move every bag item that beats the weakest worn piece of its slot onto the character (old piece goes to the bag)
	var n := 0
	var changed := true
	while changed:
		changed = false
		for g in bag.duplicate():
			if level < int(g.get("req", 1)): continue
			var worst := 1 << 60
			var wold: Dictionary = {}
			for k in slot_keys(str(g.slot)):
				var o: Dictionary = gear.get(k, {})
				var osc: int = -1 if o.is_empty() else gear_score(o)
				if osc < worst:
					worst = osc
					wold = o
			if gear_better(g, wold):
				bag.erase(g)
				place_gear(g, player_pos + Vector2(0, -40), bool(g.get("epic", false)))
				n += 1
				changed = true
				break
	return n

func sell_all_bag() -> void:
	for g in bag: gold += sell_price(g)
	bag.clear()
	sfx("note", -4.0, 1.0)
	build_equip()

func gear_tier_map() -> Dictionary:
	var gt := {}
	for gsl in gear:
		gt[str(gsl).to_lower().replace(" ", "")] = 2 if gear[gsl].epic else 1
	return gt

func draw_hero_figure(c: Control) -> void:
	var jc: Color = JOBS[job].robe
	var mid := Vector2(190, 215)
	c.draw_circle(mid + Vector2(0, 40), 150.0, Color(0.14, 0.16, 0.24, 0.6))
	var pxv := ""
	var ft = Fx.tex("ai_" + job + "_front")
	if Fx.pixel_skin and Fx.tex("px_" + job + "_front") != null:
		ft = Fx.tex("px_" + job + "_front")
		pxv = "_front"
		c.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	else:
		pxv = "_front"
	if ft != null:
		var fs := 2.3 * (1.28 if (Fx.pixel_skin and Fx.tex("px_" + job + "_front") != null) else 1.0)
		var fw: float = ft.get_width() * fs
		var fh: float = ft.get_height() * fs
		Fx.gear_tier = gear_tier_map()
		Fx.gear_job = job
		Fx.gear_overlay(c, Vector2(190.0, 450.0), fh, false, 1.0, pxv, true)
		c.draw_texture_rect(ft, Rect2(190.0 - fw / 2.0, 450.0 - fh, fw, fh), false)
		Fx.gear_overlay(c, Vector2(190.0, 450.0), fh, false, 1.0, pxv, false)
		return
	c.draw_rect(Rect2(mid + Vector2(-34, -40), Vector2(68, 110)), jc.darkened(0.2))
	c.draw_rect(Rect2(mid + Vector2(-62, -34), Vector2(24, 90)), jc.darkened(0.35))
	c.draw_rect(Rect2(mid + Vector2(38, -34), Vector2(24, 90)), jc.darkened(0.35))
	c.draw_rect(Rect2(mid + Vector2(-30, 70), Vector2(26, 70)), jc.darkened(0.5))
	c.draw_rect(Rect2(mid + Vector2(4, 70), Vector2(26, 70)), jc.darkened(0.5))
	c.draw_circle(mid + Vector2(0, -68), 28.0, Color(0.95, 0.8, 0.65))
	c.draw_arc(mid + Vector2(0, -72), 30.0, PI, TAU, 16, JOBS[job].hair, 8.0)

func build_equip() -> void:
	for ch in equip_list.get_children(): ch.queue_free()
	var hl := Label.new()
	hl.text = L(L("EQUIPMENT      ATK +%d   MAG +%d      Gold %d      [I] close") % [atk_bonus, mag_bonus, gold])
	hl.add_theme_font_size_override("font_size", 24)
	hl.add_theme_color_override("font_color", Color(0.7, 0.9, 1.0))
	hl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var ehr := HBoxContainer.new()
	equip_list.add_child(ehr)
	ehr.add_child(hl)
	var ehx := Button.new()
	ehx.text = "  X 닫기  "
	ehx.focus_mode = Control.FOCUS_NONE
	ehx.add_theme_font_size_override("font_size", 20)
	ehx.pressed.connect(toggle_equip)
	ehr.add_child(ehx)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 24)
	equip_list.add_child(row)
	var fig := Control.new()
	fig.custom_minimum_size = Vector2(210, 460)
	fig.draw.connect(func(): fig.draw_set_transform(Vector2.ZERO, 0.0, Vector2(0.55, 0.55)); draw_hero_figure(fig))
	row.add_child(fig)
	var sgrid := GridContainer.new()
	sgrid.add_theme_constant_override("h_separation", 4)
	sgrid.add_theme_constant_override("v_separation", 4)
	row.add_child(sgrid)
	sgrid.columns = 4
	for sl in SLOT_ORDER:
		var b := Button.new()
		b.custom_minimum_size = Vector2(96, 92)
		b.focus_mode = Control.FOCUS_NONE
		var col := Color(0.5, 0.5, 0.58)
		var txt := ""
		var wt := slot_type(sl)
		var gtier := 0
		if sl == "Weapon":
			col = Fx.elem_color(Fx.hero_elem)
			txt = "\n\n%s\n%s" % [L("Weapon"), L(Fx.hero_elem)]
		elif gear.has(sl):
			col = gear_col(gear[sl])
			gtier = 2 if gear[sl].epic else 1
			txt = "\n\n%s\n%s" % [L(sl), L("ATK%d") % int(gear[sl].atk)]
		else:
			txt = "\n\n%s\n-" % L(sl)
		b.text = txt
		b.add_theme_font_size_override("font_size", 13)
		var index := Relic.slot_index(wt.to_lower(),job)
		var ic: Control
		if index >= 0:
			var icon := Relic.new()
			var item: Dictionary = gear.get(sl,{})
			var enh := weapon_enh if sl=="Weapon" else int(item.get("enh",0))
			var quality := mini(2,weapon_tier()/2) if sl=="Weapon" else Relic.tier(item)
			icon.setup(index, quality, enh, sl==equip_sel)
			icon.position = Vector2(48,30)
			icon.scale = Vector2.ONE*0.875
			if sl!="Weapon" and item.is_empty(): icon.modulate.a = 0.36
			ic = icon
			b.text = ""
			var caption := Label.new()
			caption.text = L(sl) + (" +%d"%enh if enh>0 else "")
			caption.position = Vector2(2,59)
			caption.size = Vector2(92,20)
			caption.clip_text = true
			caption.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			caption.add_theme_font_size_override("font_size",13)
			caption.mouse_filter = Control.MOUSE_FILTER_IGNORE
			b.add_child(caption)
			b.tooltip_text = txt.strip_edges()
		else:
			ic = Control.new()
			ic.position = Vector2(48,24)
			ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
			ic.draw.connect(func():
				var pc := Fx.gear_col_for(wt.to_lower(),gtier) if gtier>0 else Color(0.45,0.45,0.52)
				Fx.gear_piece(ic,wt.to_lower(),Vector2.ZERO,1.55,pc,1.0 if gtier>0 else 0.5,gtier))
		b.add_child(ic)
		var sbx := StyleBoxFlat.new()
		sbx.bg_color = Color(0.1, 0.11, 0.16) if sl != equip_sel else Color(0.18, 0.2, 0.3)
		sbx.border_color = col
		sbx.set_border_width_all(4 if sl == equip_sel else 2)
		for st in ["normal", "hover", "pressed"]: b.add_theme_stylebox_override(st, sbx)
		var bn := 0
		for g in bag:
			if str(g.slot) == wt: bn += 1
		if bn > 0:
			if index<0: b.text += " +%d"%bn
			else:
				var count := Label.new()
				count.text = str(bn)
				count.position = Vector2(78,4)
				count.add_theme_font_size_override("font_size",12)
				count.mouse_filter = Control.MOUSE_FILTER_IGNORE
				b.add_child(count)
		b.pressed.connect(pick_slot.bind(sl))
		sgrid.add_child(b)
	var det := VBoxContainer.new()
	det.custom_minimum_size = Vector2(400, 0)
	det.add_theme_constant_override("separation", 8)
	row.add_child(det)
	var t := Label.new()
	t.text = L(equip_sel)
	t.add_theme_font_size_override("font_size", 22)
	t.add_theme_color_override("font_color", Color(1, 0.9, 0.5))
	det.add_child(t)
	var cur := Label.new()
	cur.add_theme_font_size_override("font_size", 17)
	if equip_sel == "Weapon":
		cur.text = L(L("%s\nGlows %s. Upgrade it in the Shop (B).") % [L(WEAPONS[job][weapon_tier()]), L(Fx.hero_elem)]) + "\n" + L("Option: %s - %s") % [L(WOPT[weapon_opt()][0]), L(WOPT[weapon_opt()][1])]
		det.add_child(cur)
		var web := Button.new()
		web.text = L(L("Enhance weapon +%d   (%dg)") % [weapon_enh + 1, weapon_enh_cost()])
		web.disabled = gold < weapon_enh_cost()
		web.focus_mode = Control.FOCUS_NONE
		web.add_theme_font_size_override("font_size", 18)
		web.pressed.connect(enhance_weapon)
		det.add_child(web)
		var wel := Label.new()
		wel.text = L(L("Weapon +%d: damage x%.2f") % [weapon_enh, 1.0 + 0.05 * float(weapon_enh)])
		wel.add_theme_font_size_override("font_size", 15)
		det.add_child(wel)
	else:
		if gear.has(equip_sel):
			var g: Dictionary = gear[equip_sel]
			cur.text = L(L("Equipped: %s\nATK +%d   MAG +%d") % [gname(g), g.atk, g.mag])
			cur.add_theme_color_override("font_color", gear_col(g).lightened(0.3))
			det.add_child(cur)
			var ecb := Button.new()
			ecb.text = L(L("Enhance +%d   (%dg)") % [int(g.get("enh", 0)) + 1, gear_enh_cost(g)])
			ecb.disabled = gold < gear_enh_cost(g)
			ecb.focus_mode = Control.FOCUS_NONE
			ecb.add_theme_font_size_override("font_size", 18)
			ecb.pressed.connect(enhance_gear.bind(equip_sel))
			det.add_child(ecb)
			var sb := Button.new()
			sb.text = L(L("Sell equipped  (+%dg)") % sell_price(g))
			sb.focus_mode = Control.FOCUS_NONE
			sb.pressed.connect(sell_equipped.bind(equip_sel))
			det.add_child(sb)
		else:
			cur.text = L("Nothing equipped here.")
			det.add_child(cur)
		var bl := Label.new()
		bl.text = L(L("In your bag (%d/%d):") % [bag.size(), BAG_CAP])
		bl.add_theme_font_size_override("font_size", 16)
		det.add_child(bl)
		var shown := 0
		for i in bag.size():
			var g: Dictionary = bag[i]
			if str(g.slot) != slot_type(equip_sel): continue
			shown += 1
			var r := HBoxContainer.new()
			var il := Label.new()
			il.text = L(L("%s  ATK+%d MAG+%d") % [gname(g), g.atk, g.mag]) + "  " + L("Lv %d") % int(g.get("req", 1))
			il.custom_minimum_size = Vector2(280, 0)
			il.add_theme_font_size_override("font_size", 15)
			il.add_theme_color_override("font_color", gear_col(g).lightened(0.3))
			r.add_child(il)
			var eb := Button.new()
			eb.text = L("Equip")
			eb.focus_mode = Control.FOCUS_NONE
			eb.pressed.connect(equip_from_bag.bind(i))
			r.add_child(eb)
			var xb := Button.new()
			xb.text = L(L("Sell +%dg") % sell_price(g))
			xb.focus_mode = Control.FOCUS_NONE
			xb.pressed.connect(sell_bag.bind(i))
			r.add_child(xb)
			det.add_child(r)
		if shown == 0:
			var e := Label.new()
			e.text = L("(no spare pieces for this slot)")
			e.add_theme_font_size_override("font_size", 14)
			det.add_child(e)
	if bag.size() > 0:
		var eb := Button.new()
		eb.text = L("Equip best items")
		eb.focus_mode = Control.FOCUS_NONE
		eb.pressed.connect(func():
			auto_equip_best()
			build_equip())
		det.add_child(eb)
		var sa := Button.new()
		sa.text = L("Sell ALL bag items")
		sa.focus_mode = Control.FOCUS_NONE
		sa.pressed.connect(sell_all_bag)
		det.add_child(sa)
	var nl := Label.new()
	nl.text = L(L("Click a slot. Rare gear drops every wave, Epic (3%) from bosses.\nBetter pieces auto-equip; weaker ones go to your bag."))
	nl.add_theme_font_size_override("font_size", 13)
	nl.add_theme_color_override("font_color", Color(0.7, 0.75, 0.85))
	equip_list.add_child(nl)

func shop_btn(text: String, cb: Callable, enabled := true, icon := "") -> void:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	var ic := Control.new()
	ic.custom_minimum_size = Vector2(44, 44)
	ic.draw.connect(draw_shop_icon.bind(ic, icon, enabled))
	row.add_child(ic)
	var b := Button.new()
	b.text = L(text)
	b.disabled = not enabled
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.add_theme_font_size_override("font_size", 18)
	b.pressed.connect(cb)
	row.add_child(b)
	shop_list.add_child(row)

func shop_card(icon: String, title: String, desc: String, price: String, enabled: bool, cb: Callable, tip := "") -> void:
	var b := Button.new()
	b.tooltip_text = tip if tip!="" else L(title)+"\n"+L(desc)
	b.custom_minimum_size = Vector2(284, 104)
	b.disabled = not enabled
	b.focus_mode = Control.FOCUS_NONE
	b.pressed.connect(cb)
	var ic := Control.new()
	ic.position = Vector2(10, 12)
	ic.custom_minimum_size = Vector2(44, 44)
	ic.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ic.draw.connect(draw_shop_icon.bind(ic, icon, enabled))
	b.add_child(ic)
	var l1 := Label.new()
	l1.text = L(title)
	l1.position = Vector2(64, 6)
	l1.size = Vector2(212, 24)
	l1.clip_text = true
	l1.add_theme_font_size_override("font_size", 17)
	l1.add_theme_color_override("font_color", Color(1.0, 0.92, 0.55) if enabled else Color(0.6, 0.6, 0.65))
	l1.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(l1)
	var l2 := Label.new()
	l2.text = L(desc)
	l2.max_lines_visible = 2
	l2.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	l2.position = Vector2(64, 32)
	l2.custom_minimum_size = Vector2(212, 44)
	l2.size = Vector2(212, 44)
	l2.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l2.clip_text = true
	l2.add_theme_font_size_override("font_size", 13)
	l2.add_theme_color_override("font_color", Color(0.85, 0.88, 0.95) if enabled else Color(0.5, 0.5, 0.55))
	l2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(l2)
	var l3 := Label.new()
	l3.text = L(price)
	l3.position = Vector2(64, 78)
	l3.size = Vector2(212, 22)
	l3.clip_text = true
	l3.add_theme_font_size_override("font_size", 15)
	l3.add_theme_color_override("font_color", Color(0.5, 1.0, 0.6) if enabled else Color(0.75, 0.45, 0.45))
	l3.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(l3)
	shop_grid.add_child(b)

func wrap_text(t: String, w: int) -> String:
	var out := ""
	var line := ""
	for word in t.split(" "):
		if line.length() + word.length() + 1 > w and line != "":
			out += line + "\n"
			line = word
		else:
			line = word if line == "" else line + " " + word
	return out + line

func change_armory_page(page: int) -> void:
	shop_page = page
	build_shop()

func set_shop_tab(i: int) -> void:
	shop_tab = i
	build_shop()

func draw_shop_icon(c: Control, kind: String, enabled: bool) -> void:
	var p := Vector2(22, 22)
	var a := 1.0 if enabled else 0.4
	c.draw_rect(Rect2(0, 0, 44, 44), Color(0.1, 0.1, 0.16, a))
	c.draw_rect(Rect2(0, 0, 44, 44), Color(0.5, 0.5, 0.62, a), false, 2.0)
	var ec := Fx.elem_color(Fx.hero_elem)
	if kind.begins_with("gear_"):
		var pieces := kind.substr(5).split(":")
		var index := Relic.slot_index(pieces[0],job)
		if index>=0:
			c.modulate.a = a
			Relic.paint(c,p,44,index,int(pieces[1]) if pieces.size()>1 else 0,0,0)
		else:
			Fx.gear_piece(c,pieces[0],p,1.3,Fx.gear_col_for(pieces[0],1),a,1)
		return
	match kind:
		"potion":
			c.draw_rect(Rect2(p.x - 8, p.y - 2, 16, 16), Color(0.9, 0.15, 0.25, a))
			c.draw_circle(p + Vector2(0, 8), 9, Color(0.9, 0.15, 0.25, a))
			c.draw_rect(Rect2(p.x - 4, p.y - 12, 8, 10), Color(0.8, 0.85, 0.9, a))
			c.draw_rect(Rect2(p.x - 5, p.y - 14, 10, 3), Color(0.6, 0.4, 0.2, a))
		"bomb":
			c.draw_circle(p + Vector2(0, 3), 12, Color(0.12, 0.12, 0.15, a))
			c.draw_circle(p + Vector2(-4, -1), 3, Color(1, 1, 1, 0.5 * a))
			c.draw_line(p + Vector2(4, -8), p + Vector2(10, -15), Color(0.7, 0.5, 0.2, a), 3)
			c.draw_circle(p + Vector2(11, -16), 4, Color(1.0, 0.7, 0.1, a))
		"haste":
			c.draw_colored_polygon(PackedVector2Array([p + Vector2(4, -16), p + Vector2(-9, 3), p + Vector2(-1, 3), p + Vector2(-5, 16), p + Vector2(10, -4), p + Vector2(2, -4)]), Color(1.0, 0.9, 0.2, a))
		"necklace":
			c.draw_arc(p + Vector2(0, -6), 14, 0.3, PI - 0.3, 16, Color(0.85, 0.85, 0.95, a), 3)
			for gi in 4:
				var ge: String = Fx.ELEMS[gi]
				c.draw_circle(p + Vector2(-12 + gi * 8, 4 + (6 if gi == 1 or gi == 2 else 0) - 6), 4, Fx.elem_color(ge))
			c.draw_colored_polygon(PackedVector2Array([p + Vector2(0, 8), p + Vector2(7, 14), p + Vector2(0, 20), p + Vector2(-7, 14)]), Color(0.9, 0.95, 1.0, a))
		"earring":
			for ex in [-9.0, 9.0]:
				c.draw_circle(p + Vector2(ex, -8), 3, Color(0.9, 0.85, 0.5, a))
				c.draw_line(p + Vector2(ex, -6), p + Vector2(ex, 4), Color(0.9, 0.85, 0.5, a), 2)
				c.draw_colored_polygon(PackedVector2Array([p + Vector2(ex, 3), p + Vector2(ex + 6, 11), p + Vector2(ex, 20), p + Vector2(ex - 6, 11)]), Color(1.0, 0.3, 0.4, a))
		"weapon":
			c.draw_line(p + Vector2(-12, 12), p + Vector2(11, -12), Color(0.9, 0.95, 1.0, a), 5)
			c.draw_line(p + Vector2(-13, 4), p + Vector2(-4, 13), Color(0.85, 0.7, 0.25, a), 4)
			c.draw_circle(p + Vector2(11, -12), 9, Color(ec.r, ec.g, ec.b, 0.45 * a))
		"skillQ", "skillE", "skillR", "skillF":
			var jc: Color = JOBS[job].col
			c.draw_circle(p, 16, Color(jc.r * 0.6, jc.g * 0.6, jc.b * 0.6, a))
			c.draw_arc(p, 16, 0, TAU, 20, Color(jc.r, jc.g, jc.b, a), 2.0)
			Fx.skill_glyph(c, str(JOBS[job].skills["QERF".find(kind.substr(5, 1))][0]), p, jc, a)
		"class":
			c.draw_circle(p + Vector2(0, -8), 7, Color(0.96, 0.8, 0.66, a))
			c.draw_rect(Rect2(p.x - 9, p.y - 1, 18, 16), Color(0.4, 0.5, 0.9, a))
			c.draw_colored_polygon(PackedVector2Array([p + Vector2(10, -14), p + Vector2(16, -8), p + Vector2(10, -2)]), Color(1.0, 0.85, 0.3, a))
		"shield":
			c.draw_colored_polygon(PackedVector2Array([p + Vector2(-13, -12), p + Vector2(13, -12), p + Vector2(11, 6), p + Vector2(0, 16), p + Vector2(-11, 6)]), Color(0.5, 0.7, 1.0, a))
			c.draw_line(p + Vector2(0, -10), p + Vector2(0, 12), Color(1, 1, 1, 0.7 * a), 2)
		"freeze":
			for fi in 3:
				var fa := fi * PI / 3.0
				c.draw_line(p + Vector2.from_angle(fa) * 14, p - Vector2.from_angle(fa) * 14, Color(0.7, 0.95, 1.0, a), 3)
		"elixir":
			c.draw_rect(Rect2(p.x - 7, p.y - 2, 14, 16), Color(0.8, 0.35, 0.95, a))
			c.draw_rect(Rect2(p.x - 3, p.y - 12, 6, 10), Color(0.8, 0.85, 0.9, a))
			c.draw_circle(p + Vector2(0, 8), 4, Color(1, 1, 1, 0.5 * a))
		"mega":
			c.draw_rect(Rect2(p.x - 8, p.y - 2, 16, 16), Color(0.2, 0.9, 0.45, a))
			c.draw_rect(Rect2(p.x - 4, p.y - 12, 8, 10), Color(0.8, 0.85, 0.9, a))
			c.draw_rect(Rect2(p.x - 1, p.y + 2, 2, 8), Color.WHITE)
			c.draw_rect(Rect2(p.x - 4, p.y + 5, 8, 2), Color.WHITE)
		"keep":
			c.draw_rect(Rect2(p.x - 14, p.y - 2, 28, 16), Color(0.7, 0.72, 0.8, a))
			c.draw_rect(Rect2(p.x - 14, p.y - 10, 7, 8), Color(0.7, 0.72, 0.8, a))
			c.draw_rect(Rect2(p.x + 7, p.y - 10, 7, 8), Color(0.7, 0.72, 0.8, a))
			c.draw_rect(Rect2(p.x - 4, p.y + 4, 8, 10), Color(0.3, 0.2, 0.1, a))
		"promote":
			c.draw_colored_polygon(PackedVector2Array([p + Vector2(-14, 8), p + Vector2(-14, -8), p + Vector2(-6, 0), p + Vector2(0, -14), p + Vector2(6, 0), p + Vector2(14, -8), p + Vector2(14, 8)]), Color(1.0, 0.82, 0.2, a))
		_:
			c.draw_circle(p, 12, Color(1.0, 0.82, 0.2, a))

func shop_label(text: String, size := 18, col := Color.WHITE) -> void:
	var l := Label.new()
	l.text = L(text)
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", col)
	shop_list.add_child(l)

const TIER_PRE := ["Awakened", "Celestial", "Mythic"]
const SKILL_MAX := 2000000000  # no skill level cap (12-13 user rule): tiers keep going forever

func evo_name(i: int) -> String:
	var base: String = str(JOBS[job].skills[i][0]) if i < 4 else str(ADV[job][i - 4][0])
	var t := skill_tier(i)
	if t == 0: return L(base)
	if t <= 2: return L(str(EVO[job][i][t - 1]))
	var nm: String = L(TIER_PRE[mini(t - 3, 2)]) + " " + L(str(EVO[job][i][1]))
	if t > 5: nm += " +%d" % (t - 5)   # past Mythic the name keeps climbing
	return nm

func skill_tier(i: int) -> int:
	return (skill_lv[i] - 1) / 10

func skill_cost(i: int) -> int:
	return 60 * skill_lv[i] * (1 + skill_tier(i))

func build_shop() -> void:
	for ch in shop_list.get_children(): ch.queue_free()
	var shr := HBoxContainer.new()
	shop_list.add_child(shr)
	var shl := Button.new()
	shl.flat = true
	shl.alignment = HORIZONTAL_ALIGNMENT_LEFT
	shl.focus_mode = Control.FOCUS_NONE
	shl.text = L("SHOP      Gold: %d      Items %d/%d      [B] close") % [gold, inv_kinds().size(), inv_cap()]
	shl.add_theme_font_size_override("font_size", 24)
	for cn in ["font_color", "font_hover_color", "font_pressed_color"]:
		shl.add_theme_color_override(cn, Color(1, 0.9, 0.4))
	shl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	shl.pressed.connect(toggle_shop)
	shr.add_child(shl)
	shop_label(L("Weapon: %s     Rank: %s") % [L(WEAPONS[job][weapon_tier()]), L(["Novice", "Class Change", "Promoted", "Promoted 2", "Promoted 3"][rank])], 15, Color(0.8, 0.9, 1.0))
	var tabs := HBoxContainer.new()
	tabs.add_theme_constant_override("separation", 8)
	for ti in 6:
		var tb := Button.new()
		tb.text = L(["Gear", "Items", "Skill Upgrade", "Class", "Keep", "Armory"][ti])
		tb.custom_minimum_size = Vector2(130, 36)
		tb.focus_mode = Control.FOCUS_NONE
		tb.add_theme_font_size_override("font_size", 18)
		tb.modulate = Color(1.0, 0.85, 0.2) if ti == shop_tab else Color(0.75, 0.75, 0.8)
		tb.pressed.connect(set_shop_tab.bind(ti))
		tabs.add_child(tb)
	shop_list.add_child(tabs)
	shop_grid = GridContainer.new()
	shop_grid.columns = 3
	shop_grid.add_theme_constant_override("h_separation", 10)
	shop_grid.add_theme_constant_override("v_separation", 10)
	shop_list.add_child(shop_grid)
	match shop_tab:
		5:
			var al: Array = armory()
			var per := 12
			var pages: int = (al.size() + per - 1) / per
			shop_page = clampi(shop_page, 0, pages - 1)
			for ai in range(shop_page * per, mini(al.size(), (shop_page + 1) * per)):
				var it: Array = al[ai]
				var rq: int = int(it[2])
				var pr: int = armory_price(rq)
				shop_card("gear_" + str(it[0]).to_lower() + ":" + str(Relic.tier(armory_gear(ai))), L(str(it[1])) + " " + L(str(it[0])), L("ATK/MAG about +%d. Needs Lv %d.") % [armory_stat(rq), rq], L("%dg") % pr, gold >= pr and level >= rq, buy_armory.bind(ai), armory_tip(ai))
			var pg := HBoxContainer.new()
			pg.alignment = BoxContainer.ALIGNMENT_CENTER
			for step in [-1,0,1]:
				var pb := Button.new()
				pb.text = ("%d / %d"%[shop_page+1,pages]) if step==0 else ("◀" if step<0 else "▶")
				pb.focus_mode = Control.FOCUS_NONE
				pb.custom_minimum_size = Vector2(82,30)
				pb.disabled = step==0 or shop_page+step<0 or shop_page+step>=pages
				pb.pressed.connect(change_armory_page.bind(shop_page+step))
				pg.add_child(pb)
			shop_list.add_child(pg)
		0:
			if weapon_lv < 4:
				var wp := weapon_cost()
				shop_card("gear_weapon:%d"%mini(2,(weapon_lv+1)/2), L(WEAPONS[job][weapon_lv + 1]), L("Stronger hits, glows %s. Needs Lv %d.") % [L(Fx.hero_elem), 5 * (weapon_lv + 1)] + "  " + L("Option: %s - %s") % [L(WOPT[WOPT_BY_JOB[job][weapon_lv + 1]][0]), L(WOPT[WOPT_BY_JOB[job][weapon_lv + 1]][1])], L("%dg") % wp, gold >= wp and level >= 5 * (weapon_lv + 1), buy_weapon)
			else:
				shop_card("gear_weapon:2", "Weapon maxed", "Best weapon equipped.", "MAX", false, func(): pass)
			shop_card("weapon", "Gear Box", "Random gear piece (5% epic).", L("%dg") % gear_box_cost(), gold >= gear_box_cost(), buy_gear_box)
			var ear_txt := "Max HP +20%. Needs Lv 30." + ("  ★ Buy now!" if level >= 30 and earrings < 2 and gold >= EARRING_COST else "")
			shop_card("earring", L("Life Earring") + " (%d/2)" % earrings, ear_txt, "MAX" if earrings >= 2 else L("%dg") % EARRING_COST, earrings < 2 and gold >= EARRING_COST and level >= 30, buy_earring)
			shop_card("necklace", "Prism Necklace", "Beats all elements. Needs Lv 50 and all 4 element necklaces.", "OWNED" if Fx.necklace else L("%dg") % NECKLACE_COST, not Fx.necklace and neck_owned.size() >= 4 and gold >= NECKLACE_COST and level >= 50, buy_necklace)
			for el in ["fire", "water", "wind", "earth"]:
				var on: bool = elem_pick == el or (elem_pick == "" and ELEM[job] == el)
				var owned: bool = neck_owned.has(el)
				shop_card("necklace", L("%s Necklace") % L(el), "Switch your element. Needs Lv 10.", "WORN" if on else (L("Wear (free)") if owned else L("%dg") % ELEM_NECK_COST), not on and (owned or (gold >= ELEM_NECK_COST and level >= 10)), buy_elem_neck.bind(el))
		1:
			for k in SHOP_ITEMS:
				var nm: String = str(L(SHOP_ITEMS[k][0])).split(" (")[0]
				shop_card(k, nm, L(ITEM_DESC[k]), L("%dg") % SHOP_ITEMS[k][1], gold >= SHOP_ITEMS[k][1] and inv_can_add(k), buy_item.bind(k))
			var bulk := HBoxContainer.new()
			bulk.add_theme_constant_override("separation", 8)
			for k2 in SHOP_ITEMS:
				var bb := Button.new()
				var nm2: String = str(L(SHOP_ITEMS[k2][0])).split(" (")[0]
				bb.text = L("%s x100 (up to)") % nm2
				bb.focus_mode = Control.FOCUS_NONE
				bb.disabled = gold < int(SHOP_ITEMS[k2][1]) or not inv_can_add(k2)
				bb.pressed.connect(buy_item_bulk.bind(k2, 100))
				bulk.add_child(bb)
			shop_list.add_child(bulk)
		2:
			var keys := ["Q", "E", "R", "F", "Z", "X"]
			var sso := slot_order()
			for ki in 6:
				var i: int = sso[ki] if ki < 4 else ki
				var req_lv: int = skill_unlock(i) if i < 4 else ADV_LEVELS[i - 4]
				var desc: String = L(SKILL_DESC[job][i]) if i < 4 else L(ADV_DESC[job][i - 4])
				var nxt := ""
				if skill_lv[i] % 10 == 0 and skill_lv[i] < SKILL_MAX: nxt = L("  EVOLVES -> %s") % (str(EVO[job][i][skill_lv[i] / 10 - 1]) if skill_lv[i] < 30 else L(TIER_PRE[mini(skill_lv[i] / 10 - 3, 2)]) + " " + str(EVO[job][i][1]))
				shop_card("skill" + keys[mini(ki, 3)], L("%s %s  Lv %d") % [keys[ki], evo_name(i), skill_lv[i]], desc + nxt, L("%dg") % skill_cost(i) if level >= req_lv else L("Unlocks at Lv %d") % req_lv, gold >= skill_cost(i) and level >= req_lv and skill_lv[i] < SKILL_MAX, upgrade_skill.bind(i))
		4:
			shop_card("keep", L("Enhance %s +%d") % [L(KEEP_NAMES[keep_stage]), keep_enh + 1], L("Castle HP +2%, barrier up, attack +1%. Endless."), L("%dg") % enh_cost(), gold >= enh_cost(), shop_enh)
			if keep_stage < KEEP_MAX:
				var kc: int = KEEP_COST[keep_stage]
				shop_card("keep", L("Tier up: %s") % L(KEEP_NAMES[keep_stage + 1]), L("Needs +%d (have +%d) and wave %d. Castle HP x%.1f base, new look.") % [KEEP_ENH_REQ[keep_stage], keep_enh, KEEP_WAVE[keep_stage], 1.0 + 0.6 * (keep_stage + 1)], L("%dg") % kc, tier_ready(), buy_keep)
			else:
				shop_card("keep", "Sky Palace", "Top tier. Keep enhancing forever.", "MAX", false, func(): pass)
		3:
			if rank == 0:
				for jk in ["knight", "bowman", "wizard"]:
					if jk != job: shop_card("class", L("Learn %s") % JOBS[jk].skills[0][0], L("Class change: use %s's first skill (key T). Needs Lv 10 and act 2 cleared (wave 20).") % L(JOBS[jk].name), "400g", wave >= Data.CHANGE_WAVE and level >= 10 and gold >= 400, class_change.bind(jk))
			if rank == 1: pass
			if rank < 2:
				shop_card("promote", "PROMOTION", L("Promotion: skill effects 1.5x bigger and flashier, basic attack range x2, +damage, +100 HP. Needs wave 10 and Lv 10."), "800g", wave >= 10 and level >= 10 and gold >= 800, promote)
			elif rank < 4:
				var pr: Array = PROMO[rank - 2]
				shop_card("promote", "PROMOTION", L("Promotion %d: skill effects bigger and flashier again, +damage, +100 HP. Needs wave %d and Lv %d.") % [rank, pr[0], pr[1]], "%dg" % pr[2], wave >= pr[0] and level >= pr[1] and gold >= pr[2], promote)
			else:
				shop_card("promote", "Promoted", "You have reached the top rank.", "MAX", false, func(): pass)

const PROMO := [[35, 30, 5000], [80, 60, 30000]]  # [wave, level, gold] for rank 3 and rank 4 (rank 2: wave 10, Lv 10, 800g)

func buy_item_bulk(k: String, n: int) -> void:
	var price: int = SHOP_ITEMS[k][1]
	if not inv_can_add(k): return
	var cnt: int = mini(n, gold / price)
	if cnt <= 0: return
	gold -= cnt * price
	for i in cnt: inv.append(k)
	sfx("note", -2.0, 1.5)
	Fx.popup_text(self, player_pos + Vector2(0, -60), "%s x%d" % [str(L(SHOP_ITEMS[k][0])).split(" (")[0], cnt], Color(0.6, 1.0, 0.8))
	build_shop()

func buy_item(k: String) -> void:
	var price: int = SHOP_ITEMS[k][1]
	if gold < price or not inv_can_add(k): return
	gold -= price
	inv.append(k)
	sfx("note", -2.0, 1.5)
	build_shop()

func weapon_cost() -> int:
	return 200 * (weapon_lv + 1) * (weapon_lv + 1)

func weapon_enh_cost() -> int:
	return int(150.0 * float(weapon_lv + 1) * pow(1.17, float(weapon_enh)) * (1.0 + 0.05 * float(wave)))

func enhance_weapon() -> void:
	var c := weapon_enh_cost()
	if weapon_enh >= 5 + 2 * level:
		Fx.popup_text(self, player_pos + Vector2(0, -60), L("Raise your level to enhance more"), Color(1.0, 0.5, 0.4))
		return
	if gold < c: return
	gold -= c
	weapon_enh += 1
	refresh_power()
	var col := Fx.elem_color(Fx.hero_elem)
	power_up_fx("%s +%d" % [L("Weapon enhanced"), weapon_enh], col, weapon_enh % 5 == 0)
	add_ring(player_pos, col, 100.0 + 10.0 * minf(float(weapon_enh), 20.0), 0.45)
	sfx("crasher", -4.0, 1.2 + 0.02 * minf(float(weapon_enh), 20.0))
	build_equip()
	if shop_open: build_shop()

func buy_weapon() -> void:
	if weapon_lv >= 4 or gold < weapon_cost() or level < 5 * (weapon_lv + 1): return
	gold -= weapon_cost()
	weapon_lv += 1
	refresh_power()
	add_ring(player_pos, Fx.elem_color(Fx.hero_elem), 180.0, 0.6)
	sfx("crasher", -4.0, 1.4)
	build_shop()

func buy_elem_neck(el: String) -> void:
	if not neck_owned.has(el):
		if gold < ELEM_NECK_COST or level < 10: return
		gold -= ELEM_NECK_COST
		neck_owned.append(el)
	elem_pick = el
	Fx.hero_elem = el
	sfx("note", 2.0, 1.6)
	build_shop()

func gear_box_cost() -> int:
	return int(40.0 * (1.0 + 0.6 * float(wave)))

func armory_gear(i: int) -> Dictionary:
	var al: Array = armory()
	var it: Array = al[i]
	var rq: int = int(it[2])
	var st: int = armory_stat(rq)
	var a := st
	var m := st
	if i % 3 == 1: a = int(st * 1.35); m = int(st * 0.6)
	elif i % 3 == 2: m = int(st * 1.35); a = int(st * 0.6)
	return {"name": "%s %s" % [it[1], it[0]], "atk": a, "mag": m, "epic": false, "slot": str(it[0]), "enh": 0, "ba": a, "bm": m, "req": rq}

# hover text: what you wear in that slot now, and what changes
func armory_tip(i: int) -> String:
	var g: Dictionary = armory_gear(i)
	var worst := 1 << 60
	var wk := ""
	var lines: Array = []
	for k in slot_keys(str(g.slot)):
		var o: Dictionary = gear.get(k, {})
		if o.is_empty():
			lines.append(L("%s: nothing equipped") % L(str(k)))
		else:
			lines.append(L("%s: %s  ATK %d  MAG %d") % [L(str(k)), gname(o), int(o.atk), int(o.mag)])
		var sc2: int = -1 if o.is_empty() else gear_score(o)
		if sc2 < worst:
			worst = sc2
			wk = str(k)
	var old: Dictionary = gear.get(wk, {})
	var da: int = int(g.atk) - (0 if old.is_empty() else int(old.atk))
	var dm: int = int(g.mag) - (0 if old.is_empty() else int(old.mag))
	var res: String = L("Now worn:") + "\n" + "\n".join(lines) + "\n" + L("If you equip this: ATK %+d  MAG %+d") % [da, dm]
	if not old.is_empty() and gear_score(g) <= gear_score(old): res += "\n" + L("(Not better: it will go to your bag)")
	return res

func buy_armory(i: int) -> void:
	var al: Array = armory()
	if i >= al.size(): return
	var it: Array = al[i]
	var rq: int = int(it[2])
	var pr: int = armory_price(rq)
	if gold < pr or level < rq: return
	gold -= pr
	place_gear(armory_gear(i), player_pos + Vector2(0, -40), false)
	build_shop()

func buy_gear_box() -> void:
	if gold < gear_box_cost(): return
	gold -= gear_box_cost()
	drop_gear(randf() < 0.05, player_pos + Vector2(0, -40))
	build_shop()

func buy_earring() -> void:
	if earrings >= 2 or gold < EARRING_COST or level < 30: return
	gold -= EARRING_COST
	earrings += 1
	sfx("note", 2.0, 1.9)
	Fx.popup_text(self, player_pos + Vector2(0, -60), L("Max HP +20%"), Color(1.0, 0.5, 0.6))
	build_shop()

func buy_necklace() -> void:
	if gold < NECKLACE_COST or level < 50 or neck_owned.size() < 4: return
	gold -= NECKLACE_COST
	Fx.necklace = true
	sfx("note", 2.0, 1.8)
	build_shop()

func upgrade_skill(i: int) -> void:
	if gold < skill_cost(i) or skill_lv[i] >= SKILL_MAX: return
	gold -= skill_cost(i)
	skill_lv[i] += 1
	sfx("note", 0.0, 1.3)
	if skill_lv[i] % 10 == 1 and skill_lv[i] > 1:
		sfx("boom", -4.0, 1.2)
		Fx.popup_text(self, player_pos + Vector2(0, -70), L("EVOLVED: %s") % evo_name(i), Color(1.0, 0.9, 0.4))
		add_ring(player_pos, JOBS[job].col, 220.0, 0.7)
		for k in mini(skill_tier(i), 5):
			add_ring(player_pos, Color.from_hsv(0.12 + 0.1 * k, 0.5, 1.0), 260.0 + 60.0 * k, 0.8 + 0.1 * k)
		shake = maxf(shake, 16.0)
		cam_punch = maxf(cam_punch, 0.1)
	build_shop()

func class_change(jk: String) -> void:
	if gold < 400 or level < 10: return
	gold -= 400
	rank = 1
	refresh_power()
	sub_job = jk
	power_up_fx("", Color(0.8, 0.5, 1.0), true)
	build_shop()

func power_up_fx(extra: String, col: Color, big := false) -> void:
	for i in (4 if big else 2):
		add_ring(player_pos, col, 90.0 + 70.0 * i + (60.0 if big else 0.0), 0.35 + 0.12 * i)
	Fx.popup_text(self, player_pos + Vector2(0, -64), L("POWER UP!") + ("  " + extra if extra != "" else ""), col)
	cam_punch = maxf(cam_punch, 0.08 if big else 0.04)
	shake = maxf(shake, 10.0 if big else 4.0)
	sfx("rise", 2.0, 1.6)
	if big: sfx("boom", -2.0, 1.2)


func promote() -> void:
	if rank >= 4: return
	var need: Array = [10, 10, 800] if rank < 2 else PROMO[rank - 2]
	if gold < need[2] or wave < need[0] or level < need[1]: return
	gold -= need[2]
	rank = 2 if rank < 2 else rank + 1
	refresh_power()
	power_up_fx(L("Promoted") + ("" if rank < 3 else " %d" % (rank - 1)), Color(1.0, 0.85, 0.3), true)
	build_shop()

func use_item(idx: int) -> void:
	if idx >= inv.size(): return
	var k: String = inv[idx]
	inv.remove_at(idx)
	if k in ["potion", "mega", "bomb", "freeze", "elixir"]:
		recent_items.append([{"potion": "Potion", "mega": "Mega Potion", "bomb": "Bomb", "freeze": "Frost Bomb", "elixir": "Elixir"}[k], 5.0])
	match k:
		"potion":
			lantern_hp = mini(lantern_max, lantern_hp + int(lantern_max * 0.25))
			player_hp = mini(player_max, player_hp + int(player_max * 0.5))
			Fx.popup_text(self, player_pos, L("Castle +25%, You +50%"), Color(0.4, 1.0, 0.5))
		"haste":
			buff_t = 8.0
			Fx.popup_text(self, player_pos, "HASTE!", Color(1.0, 0.9, 0.3))
		"shield":
			shield_t = 8.0
			Fx.popup_text(self, player_pos, "AEGIS!", Color(0.6, 0.8, 1.0))
			add_ring(player_pos, Color(0.6, 0.8, 1.0), 160.0, 0.5)
		"freeze":
			for e in living():
				e.stun_t = 4.0
				e.frozen = true
			add_ring(player_pos, Color(0.6, 0.9, 1.0), 600.0, 0.6)
			Fx.popup_text(self, player_pos, "FROZEN!", Color(0.6, 0.9, 1.0))
			sfx("crack", 0.0, 1.2)
		"elixir":
			for ci in cds.size(): cds[ci] = 0.0
			Fx.popup_text(self, player_pos, "COOLDOWNS RESET!", Color(1.0, 0.8, 1.0))
			add_ring(player_pos, Color(1.0, 0.8, 1.0), 200.0, 0.5)
		"mega":
			lantern_hp = lantern_max
			player_hp = player_max
			Fx.popup_text(self, player_pos, "FULL HEAL!", Color(0.5, 1.0, 0.6))
			add_ring(player_pos, Color(0.5, 1.0, 0.6), 300.0, 0.6)
		"bomb":
			var dmg := 60 + level * 12 + atk_bonus * 3
			for e in living(): hit_enemy(e, dmg, (e.position - player_pos).normalized(), 500.0, Color(1.0, 0.6, 0.2))
			add_ring(player_pos, Color(1.0, 0.6, 0.2), 500.0, 0.5)
			shake = maxf(shake, 14.0)
			sfx("boom", 2.0, 1.0)
	sfx("note", -4.0, 1.7)

const SAVE_DIR := "user://saves"
var slot_id := ""
var slot_name := ""
var save_edit: LineEdit
var load_scroll: ScrollContainer
var load_panel: Control
var load_list: VBoxContainer
var last_save_ms := 0
var saved_flash := 0.0

func new_slot() -> void:
	clones.clear()
	slot_id = "a%d" % int(Time.get_unix_time_from_system())
	slot_name = "%s  %s" % [L(JOBS[job].name), Time.get_datetime_string_from_system(false, true).replace("T", " ")]

func save_game(silent := false, snapshot_name := "") -> void:
	if catalog_on: return
	last_save_ms = Time.get_ticks_msec()
	if slot_id == "": new_slot()
	DirAccess.make_dir_recursive_absolute(SAVE_DIR)
	var c := ConfigFile.new()
	var nm := slot_name if snapshot_name == "" else snapshot_name
	var sid := slot_id if snapshot_name == "" else "m%d_%d" % [int(Time.get_unix_time_from_system()), randi() % 1000]
	c.set_value("meta", "name", nm)
	c.set_value("meta", "time", Time.get_datetime_string_from_system(false, true).replace("T", " "))
	c.set_value("meta", "unix", int(Time.get_unix_time_from_system()))
	c.set_value("s", "job", job)
	c.set_value("s", "wave", wave - (1 if phase == "night" and wave > 0 else 0))
	c.set_value("s", "level", level)
	c.set_value("s", "xp", xp)
	c.set_value("s", "gold", gold)
	c.set_value("s", "skill_lv", skill_lv)
	c.set_value("s", "inv", inv)
	c.set_value("s", "rank", rank)
	c.set_value("s", "sub_job", sub_job)
	c.set_value("s", "atk", atk_bonus)
	c.set_value("s", "mag", mag_bonus)
	c.set_value("s", "gear", gear)
	c.set_value("s", "bag", bag)
	c.set_value("s", "keep", keep_stage)
	c.set_value("s", "keep_enh", keep_enh)
	c.set_value("s", "best_wave", best_wave)
	c.set_value("s", "keep_tot", keep_tot)
	c.set_value("s", "kills", total_kills)
	c.set_value("s", "prio", prio)
	c.set_value("s", "card_mode", card_mode)
	c.set_value("s", "auto_v2", true)
	c.set_value("s", "vcards", vcards)
	c.set_value("s", "card_pow_n", card_pow_n)
	c.set_value("s", "song", song)
	c.set_value("s", "castle_mult", castle_mult)
	c.set_value("s", "speed_mult", speed_mult)
	c.set_value("s", "cd_mult", cd_mult)
	c.set_value("s", "drop", drop_rate)
	c.set_value("s", "drop30", true)
	c.set_value("s", "necklace", Fx.necklace)
	c.set_value("s", "earrings", earrings)
	c.set_value("s", "neck_owned", neck_owned)
	c.set_value("s", "weapon_enh", weapon_enh)
	c.set_value("s", "elem_pick", elem_pick)
	c.set_value("s", "ult_on", ult_on)
	c.set_value("s", "passive_on", passive_on)
	c.set_value("s", "mastery", Fx.mastery)
	c.set_value("s", "weapon", weapon_lv)
	c.set_value("s", "stats", stats)
	c.save("%s/%s.cfg" % [SAVE_DIR, sid])
	if silent: saved_flash = 1.5
	else: Fx.popup_text(self, player_pos + Vector2(0, -80), L("Saved: %s") % nm, Color(0.6, 1.0, 0.8))

func slot_list() -> Array:
	var out: Array = []
	var d := DirAccess.open(SAVE_DIR)
	if d == null: return out
	for fn in d.get_files():
		if not fn.ends_with(".cfg"): continue
		var c := ConfigFile.new()
		if c.load("%s/%s" % [SAVE_DIR, fn]) != OK: continue
		if RETIRED_JOBS.has(str(c.get_value("s", "job", "monk"))): continue
		out.append({"path": "%s/%s" % [SAVE_DIR, fn], "name": str(c.get_value("meta", "name", fn)), "job": str(c.get_value("s", "job", "monk")), "wave": int(c.get_value("s", "wave", 0)), "level": int(c.get_value("s", "level", 1)), "time": str(c.get_value("meta", "time", "")), "unix": int(c.get_value("meta", "unix", 0))})
	# legacy single-slot save from earlier versions
	var lc := ConfigFile.new()
	if lc.load("user://lantern_save.cfg") == OK and not RETIRED_JOBS.has(str(lc.get_value("s", "job", "monk"))):
		out.append({"path": "user://lantern_save.cfg", "name": "Old save", "job": str(lc.get_value("s", "job", "monk")), "wave": int(lc.get_value("s", "wave", 0)), "level": int(lc.get_value("s", "level", 1)), "time": "earlier version", "unix": 0})
	out.sort_custom(func(x, y): return x.unix > y.unix)
	return out

func build_load_list() -> void:
	for ch in load_list.get_children(): ch.queue_free()
	var sl := slot_list()
	if sl.is_empty():
		var l := Label.new()
		l.text = L("No saved games yet.")
		load_list.add_child(l)
	for s in sl:
		var b := Button.new()
		b.text = L(L("%s   |   %s  Lv %d  Wave %d   |   %s") % [s.name, L(JOBS[s.job].name) if JOBS.has(s.job) else s.job, s.level, s.wave, s.time])
		b.add_theme_font_size_override("font_size", 16)
		b.pressed.connect(load_game.bind(s.path))
		load_list.add_child(b)

func load_game(path: String) -> void:
	if load_panel != null: load_panel.visible = false
	var c := ConfigFile.new()
	if c.load(path) != OK: return
	start_job(str(c.get_value("s", "job", "monk")))
	slot_id = path.get_file().get_basename()
	slot_name = str(c.get_value("meta", "name", slot_name))
	wave = int(c.get_value("s", "wave", 0))
	level = int(c.get_value("s", "level", 1))
	xp = int(c.get_value("s", "xp", 0))
	gold = int(c.get_value("s", "gold", 0))
	skill_lv = Array(c.get_value("s", "skill_lv", [1, 1, 1, 1]))
	while skill_lv.size() < 6: skill_lv.append(1)
	inv = Array(c.get_value("s", "inv", []))
	rank = int(c.get_value("s", "rank", 0))
	sub_job = str(c.get_value("s", "sub_job", ""))
	if RETIRED_JOBS.has(sub_job): sub_job = ""
	atk_bonus = int(c.get_value("s", "atk", 0))
	mag_bonus = int(c.get_value("s", "mag", 0))
	gear = Dictionary(c.get_value("s", "gear", {}))
	bag = Array(c.get_value("s", "bag", []))
	for gk in gear.keys():
		if not gear[gk].has("slot"): gear[gk]["slot"] = gk
		if not SLOT_ORDER.has(str(gk)):
			var og: Dictionary = gear[gk]
			atk_bonus -= int(og.atk)
			mag_bonus -= int(og.mag)
			gold += sell_price(og)
			gear.erase(gk)
	keep_stage = int(c.get_value("s", "keep", 0))
	keep_enh = int(c.get_value("s", "keep_enh", 0))
	best_wave = int(c.get_value("s", "best_wave", wave))
	keep_tot = int(c.get_value("s", "keep_tot", 0))
	total_kills = int(c.get_value("s", "kills", 0))
	prio = Array(c.get_value("s", "prio", prio))
	if not prio.has("wis"): prio.append("wis")
	card_mode = int(c.get_value("s", "card_mode", 4))
	if not bool(c.get_value("s", "auto_v2", false)): card_mode = 4
	vcards = Dictionary(c.get_value("s", "vcards", {}))
	card_pow_n = int(c.get_value("s", "card_pow_n", 0))
	song = int(c.get_value("s", "song", 0))
	if card_mode_btn != null:
		card_mode = (card_mode + 4) % 5
		cycle_card_mode()
	castle_mult = float(c.get_value("s", "castle_mult", 1.0))
	speed_mult = float(c.get_value("s", "speed_mult", 1.0))
	cd_mult = float(c.get_value("s", "cd_mult", 1.0))
	drop_rate = float(c.get_value("s", "drop", 0.3))
	if not bool(c.get_value("s", "drop30", false)): drop_rate = maxf(0.3, drop_rate - 0.1)
	Fx.necklace = bool(c.get_value("s", "necklace", false))
	earrings = int(c.get_value("s", "earrings", 0))
	neck_owned = Array(c.get_value("s", "neck_owned", []))
	if elem_pick != "" and not neck_owned.has(elem_pick): neck_owned.append(elem_pick)
	weapon_enh = int(c.get_value("s", "weapon_enh", 0))
	elem_pick = str(c.get_value("s", "elem_pick", ""))
	ult_on = bool(c.get_value("s", "ult_on", true))
	passive_on = bool(c.get_value("s", "passive_on", false))
	var mm = c.get_value("s", "mastery", {})
	for me in ["fire", "water", "wind", "earth"]: Fx.mastery[me] = int(mm.get(me, 0)) if mm is Dictionary else 0
	Fx.res_wave = maxi(wave, 1)
	if elem_pick != "": Fx.hero_elem = elem_pick
	weapon_lv = int(c.get_value("s", "weapon", 0))
	stats = {"str": 0, "dex": 0, "con": 0, "int": 0, "wis": 0}
	var ss: Dictionary = Dictionary(c.get_value("s", "stats", {}))
	for k in ss: stats[k] = int(ss[k])
	lantern_max = castle_max(maxi(wave, 1))
	lantern_hp = lantern_max
	cur_theme = theme_idx()
	refresh_power()

func set_speed(v: float) -> void:
	Fx.base_speed = v
	Engine.time_scale = v
	for si in speed_btns.size():
		var on: bool = is_equal_approx(v, [0.8, 1.0, 1.2, 1.5][si])
		var bt: Button = speed_btns[si]
		bt.modulate = Color(1.0, 0.85, 0.2) if on else Color(0.75, 0.75, 0.8)

func toggle_pause() -> void:
	if not chosen or over or choosing: return
	paused = not paused
	pause_box.visible = paused

func start_job(j: String) -> void:
	passive_on = false
	Fx.mastery = {"fire": 0, "water": 0, "wind": 0, "earth": 0}
	job = j
	chosen = true
	new_slot()
	Fx.hero_elem = ELEM[j]
	refill_barrier()
	Fx.crit_chance = 0.30 if j == "ranger" else (0.2 if j == "bowman" else 0.05)
	stats = {"str": 0, "dex": 0, "con": 0, "int": 0, "wis": 0}
	Fx.necklace = false
	earrings = 0
	neck_owned = []
	weapon_enh = 0
	elem_pick = ""
	vcards = {}
	card_pow_n = 0
	gim = 0.0
	combo = 0
	song = 0
	chorus_t = 0.0
	rapid_t = 0.0
	zones.clear()
	Fx.dmg_mult = 1.0
	Fx.skill_t = 0.0
	bgm_streams = {"normal": Fx.synth_music(false), "boss": Fx.synth_music(true)}
	for k in ["field", "boss"]:
		var st = load("res://music/%s.mp3" % k)
		if st is AudioStreamMP3:
			st.loop = true
			bgm_streams["normal" if k == "field" else "boss"] = st
	bgm = AudioStreamPlayer.new()
	bgm.stream = bgm_streams["normal"]
	bgm.volume_db = -7.0
	add_child(bgm)
	if bgm.is_inside_tree() and DisplayServer.get_name() != "headless": bgm.play()
	heart = AudioStreamPlayer.new()
	heart.stream = make_heartbeat()
	heart.volume_db = -7.0
	add_child(heart)
	if heart.is_inside_tree() and DisplayServer.get_name() != "headless": heart.play()
	select_box.visible = false
	phase = "day"
	timer = DAY_TIME

func _process(delta: float) -> void:
	Fx.hitstop_watchdog()
	stance_button.visible = chosen and job=="knight" and not (over or choosing or paused or catalog_on)
	if choosing or paused or over or catalog_on: pending_skill = -1
	for sbn in side_btns: sbn.visible = not (equip_open or shop_open)
	if over:
		if Input.is_action_just_pressed("ui_accept"): retry_wave()
		return
	Fx.halt = paused or not chosen or choosing or over
	Fx.player_pos = player_pos
	Fx.player_visible = chosen and stealth_t <= 0.0 and not over
	Fx.player_solid = chosen and not over
	if card_box.visible:
		card_t -= delta / maxf(Engine.time_scale, 0.01)
		if card_title != null: card_title.text = L("Fate Lantern Chest") + " - " + L(CHEST_NAMES[chest_tier]) + "   (%d)" % maxi(0, ceili(card_t))
		if card_t <= 0.0 and cur_cards.size() > 0: pick_card(best_card_idx())
	if paused or not chosen or choosing:
		queue_redraw()
		hudc.queue_redraw()
		return
	# movement
	var v := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	if stick_v.length() > 0.12: v = stick_v
	if catalog_on: v = Vector2.ZERO
	Fx.hero_moving = v.length() > 0.1
	Fx.hero_rank = rank
	var gt := {}
	for gsl in gear:
		gt[str(gsl).to_lower().replace(" ", "")] = 2 if gear[gsl].epic else 1
	Fx.gear_tier = gt
	Fx.gear_job = job
	Fx.rage_aura = passive_on
	if atk_cd > last_atk_cd + 0.01:
		atk_anim = 0.3
		Fx.atk_side = 1 - Fx.atk_side
	last_atk_cd = atk_cd
	atk_anim = maxf(0.0, atk_anim - delta)
	aim_mark_t = maxf(0.0, aim_mark_t - delta)
	for ri in range(recent_items.size() - 1, -1, -1):
		recent_items[ri][1] -= delta
		if recent_items[ri][1] <= 0.0: recent_items.remove_at(ri)
	Fx.punch_prog = 1.0 - atk_anim / 0.3 if atk_anim > 0.0 else 1.0
	diag_t = maxf(0.0, diag_t - delta)
	var auto_near := false
	var aim_locked := false
	if auto_on:
		var ne = nearest_enemy(true)
		if ne != null:
			var dv: Vector2 = ne.position - player_pos
			var ranged: bool = job == "wizard" or job == "cleric" or job == "bowman"
			if dv.length() < (480.0 if ranged else 62.0 * reach_mult() + 28.0):
				auto_near = true
			if dv.length() < 560.0:
				facing = dv.normalized()
				aim_locked = true
				if absf(dv.x) > 5.0: face_x = signf(dv.x)
			var touch_e = null
			var td := 1e9
			for te in enemies:
				if te.dead: continue
				var tdl: float = te.position.distance_to(lantern_pos)
				if tdl <= BARRIER_R + 50.0 and te.position.distance_to(player_pos) < td:
					td = te.position.distance_to(player_pos)
					touch_e = te
			if v == Vector2.ZERO and not auto_near and touch_e != null:
				var gv: Vector2 = touch_e.position - player_pos
				v = gv.normalized()
			elif v == Vector2.ZERO and not auto_near:
				# no longer tied to the patrol ring: go after the target (castle attackers first)
				v = dv.normalized() if dv.length() > 1.0 else auto_orbit(delta)
		elif v == Vector2.ZERO:
			v = auto_orbit(delta)
	if auto_on and v == Vector2.ZERO and not auto_near and nearest_enemy() == null and player_pos.distance_to(lantern_pos) > AUTO_R + 160.0:
		v = (lantern_pos - player_pos).normalized()
	if v != Vector2.ZERO:
		var diag: bool = absf(v.x) > 0.1 and absf(v.y) > 0.1
		if aim_locked:
			pass
		elif diag:
			diag_t = 0.2
			facing = v.normalized()
			if absf(v.x) > 0.1: face_x = signf(v.x)
		elif diag_t <= 0.0 or auto_on:
			facing = v.normalized()
			if absf(v.x) > 0.1: face_x = signf(v.x)
		player_pos += v * 276.0 * speed_mult * (1.5 if move_buff_t > 0.0 else 1.0) * (0.88 if act_fx() == "ice" else 1.0) * delta
	player_pos = player_pos.clamp(Vector2(80, 90), WORLD - Vector2(80, 80))
	# attack
	atk_cd -= delta * combo_speed() * (1.5 if rapid_t > 0.0 else 1.0) * (1.5 if (passive_on and job == "monk") else (1.4 if (passive_on and job == "ranger") else (1.3 if (passive_on and job == "bowman") else 1.0)))
	if passive_on and job == "cleric" and phase == "night":
		lantern_hp = mini(lantern_max, lantern_hp + int(ceil(lantern_max * 0.02 * delta)))
		player_hp = mini(player_max, player_hp + int(ceil(player_max * 0.01 * delta)))
	combo_reset -= delta
	swing = maxf(0.0, swing - delta)
	for fxa in atk_fx: fxa.t += delta / 0.22
	atk_fx = atk_fx.filter(func(q): return q.t < 1.0)
	if combo_reset <= 0.0: combo_i = 0
	if atk_cd <= 0.0 and (auto_near or atk_touch_id >= 0 or (touch_seen and atk_auto and enemy_in_reach()) or Input.is_key_pressed(KEY_SPACE) or Input.is_key_pressed(KEY_J)) and not catalog_on:
		attack()
	for ci in cds.size(): cds[ci] = maxf(0.0, cds[ci] - delta)
	ult_cd = maxf(0.0, ult_cd - delta)
	court.remaining = maxf(0.0,court.remaining-delta)
	flush_skill()
	if auto_on and ult_on and ult_cd <= 0.0 and level >= ULT_LEVEL and player_hp >= int(player_max * 0.6):
		var ucount := 0
		for ue in enemies:
			if not ue.dead and ue.position.distance_to(player_pos) < 400.0: ucount += 1
		if ucount >= 8: use_ult()
	Fx.skill_t = maxf(0.0, Fx.skill_t - delta)
	saved_flash = maxf(0.0, saved_flash - delta)
	if Time.get_ticks_msec() - last_save_ms > 10000 and wave > 0: save_game(true)
	hurt_t = maxf(0.0, hurt_t - delta)
	if keep_auto and chosen and not over:
		keep_auto_t -= delta
		if keep_auto_t <= 0.0:
			keep_auto_t = 0.4
			if tier_ready(): buy_keep()
			elif gold >= enh_cost(): buy_enh()
	if stats.wis > 0 and player_hp > 0:
		wis_acc += player_max * 0.0008 * stats.wis * delta
		if wis_acc >= 1.0:
			player_hp = mini(player_max, player_hp + int(wis_acc))
			wis_acc -= floor(wis_acc)
	for cf in coin_fx.duplicate():
		cf.t += delta
		if cf.t > 0.45 + cf.off:
			coin_fx.erase(cf)
			if randf() < 0.3: sfx("hit", -16.0, 2.8)
	calm_t += delta
	vamp_cd = maxf(0.0, vamp_cd - delta)
	if passive_on and chosen and not over and not paused and player_hp > 1:
		crash_acc += float(player_max) * 0.01 * delta
		if crash_acc >= 1.0:
			var lose: int = int(crash_acc)
			crash_acc -= float(lose)
			player_hp = maxi(1, player_hp - lose)
			calm_t = 0.0
	player_max = int((100 + 30 * level + 8 * stats.con + 100 * rank) * (1.5 if job == "ranger" else 1.0) * pow(1.03, minf(float(level), 150.0)) * (1.0 + 0.2 * float(earrings)))
	if calm_t > 5.0 and player_hp < player_max and int(calm_t * 2.0) != int((calm_t - delta) * 2.0): player_hp = mini(player_max, player_hp + maxi(1, player_max / 150))
	if bgm != null and (boss_ref != null) != bgm_boss:
		bgm_boss = boss_ref != null
		bgm.stream = bgm_streams["boss" if bgm_boss else "normal"]
		if DisplayServer.get_name() != "headless": bgm.play()
		if bgm_boss:
			sfx("boom", 8.0, 0.5)
			sfx("warcry", 2.0, 0.6)
			shake = maxf(shake, 14.0)
			flash_t = maxf(flash_t, 0.3)
		if heart != null: heart.pitch_scale = 1.5 if bgm_boss else 1.0
	if heart != null: heart.volume_db = lerpf(heart.volume_db, 4.0 if bgm_boss else -7.0, clampf(delta * 3.0, 0.0, 1.0))
	if bgm != null: bgm.volume_db = lerpf(bgm.volume_db, -6.0 if bgm_boss else -7.0, clampf(delta * 3.0, 0.0, 1.0))
	if pending_cards > 0 and not choosing:
		pending_cards -= 1
		show_cards()
	
	meteor_flash = maxf(0.0, meteor_flash - delta)
	kick_t = maxf(0.0, kick_t - delta)
	punch_t = maxf(0.0, punch_t - delta)
	stab_t = maxf(0.0, stab_t - delta)
	stealth_t = maxf(0.0, stealth_t - delta)
	shield_t = maxf(0.0, shield_t - delta)
	buff_t = maxf(0.0, buff_t - delta)
	move_buff_t = maxf(0.0, move_buff_t - delta)
	update_thunder(delta)
	update_q(delta)
	update_prayer(delta)
	update_bolts(delta)
	update_fx(delta)
	curse_wave = maxf(0.0, curse_wave - delta)
	boom_cd = maxf(0.0, boom_cd - delta)
	if not catalog_on and Input.is_key_pressed(KEY_Q): use_skill(slot_order()[0])
	if not catalog_on and Input.is_key_pressed(KEY_E): use_skill(slot_order()[1])
	if not catalog_on and Input.is_key_pressed(KEY_R): use_skill(slot_order()[2])
	if not catalog_on and Input.is_key_pressed(KEY_F): use_skill(slot_order()[3])
	if not catalog_on and Input.is_key_pressed(KEY_T): use_sub()
	if not catalog_on and Input.is_key_pressed(KEY_Z): use_adv(0)
	if not catalog_on and Input.is_key_pressed(KEY_X): use_adv(1)
	if auto_on:
		var an = nearest_enemy(true)
		if an != null and an.position.distance_to(player_pos) > 460.0: an = null
		if an != null:
			for ai in 4:
				if level >= skill_unlock(ai) and cds[ai] <= 0.0 and req_ok(ai):
					use_skill(ai)
					break
			for aj in 2:
				if level >= ADV_LEVELS[aj] and cds[5 + aj] <= 0.0:
					use_adv(aj)
					break
			if rank >= 1: use_sub()
	auto_potion_cd = maxf(0.0, auto_potion_cd - delta)
	if chosen and not over and not catalog_on and auto_potion_cd <= 0.0:
		var low: bool = player_hp < player_max * 0.45 or lantern_hp < lantern_max * 0.4
		var critical: bool = player_hp < player_max * 0.2 or lantern_hp < lantern_max * 0.2
		if low and "potion" in inv:
			auto_potion_cd = 1.0
			use_item(inv.find("potion"))
		elif critical and "mega" in inv:
			auto_potion_cd = 1.0
			use_item(inv.find("mega"))
	update_clones(delta)
	update_whirl(delta)
	update_gimmicks(delta)
	update_boss_magic(delta)
	update_meteors(delta)
	update_eshots(delta)
	update_vfx(delta)
	update_quakes(delta)
	for bb in booms2.duplicate():
		bb.t += delta
		if bb.t > 0.7: booms2.erase(bb)
	update_barrier(delta)
	update_cleric(delta)
	update_items(delta)
	# phases
	timer -= delta
	if phase == "day":
		if timer <= 0.0: start_night()
	else:
		spawn_cd -= delta
		if to_spawn > 0 and spawn_cd <= 0.0 and enemies.size() < Data.MAX_ALIVE:
			# steady pace from all four sides in turn, never one big clump
			var grp := mini(to_spawn, clampi(ceili(float(wave_total) / 20.0), 1, 40))
			# stretch the spawning over ~Data.WAVE_SECS(wave) seconds so one wave lasts about 45 s (12-13: stages were too short)
			var ngroups := maxf(1.0, ceil(float(wave_total) / float(grp)))
			spawn_cd = clampf(Data.wave_secs(wave) / ngroups, 1.2, 8.0)
			spawn_dir = (spawn_dir + 1 + (randi() % 3)) % 8
			var gate_index := spawn_dir % 4
			for gi in grp:
				to_spawn -= 1
				spawn_enemy(-99.0,gate_index)
		if to_spawn == 0 and enemies.is_empty():
			phase = "day"; timer = DAY_TIME
			var bonus := 10 * wave if wave > best_wave else 0
			best_wave = maxi(best_wave, wave)
			gold += bonus
			Fx.popup_text(self, player_pos + Vector2(0, -50), L("WAVE CLEAR  +%dg") % bonus, Color(1.0, 0.9, 0.3))
			pending_cards += 1
			slot_ready = true
			if slot_btn != null: slot_btn.visible = true
			if wave % Data.ACT_LEN == 0:
				gold += bonus * 4
				timer = 1.0
				Fx.popup_text(self, player_pos + Vector2(0, -110), L("ACT %d CLEARED!  +%dg") % [act_idx() + 1, bonus * 4], Color(1.0, 0.9, 0.3))
				show_tip(L("Act cleared! The next wave starts right away. Open the shop with B any time."))
			save_game()
			lantern_hp = mini(lantern_max, lantern_hp + int(lantern_max * 0.04))
	if lantern_hp <= 0: end_game(false)
	camera_motion(delta)
	flash_t = maxf(0.0, flash_t - delta)
	kill_t -= delta
	if kill_t <= 0.0: kill_streak = 0
	cam.position = WORLD * 0.5  # fixed camera: the whole field is always in view
	hud.text = "LV.%d  " % level + L(L("%s   Wave %d  [%s %d]") % [L(JOBS[job].name), wave, phase, int(maxf(timer, 0))])
	queue_redraw()
	hudc.queue_redraw()

var ck := {}
const CK_PATH := "user://chars.cfg"

func ck_load() -> void:
	var c := ConfigFile.new()
	if c.load(CK_PATH) != OK: return
	for jk in JOBS: ck[jk] = int(c.get_value("k", jk, 0))

func ck_save() -> void:
	var c := ConfigFile.new()
	for jk in ck: c.set_value("k", jk, ck[jk])
	c.save(CK_PATH)

func char_lv_of(kills: int) -> int:
	return 1 + int(sqrt(float(kills) / 20.0))

func char_lv() -> int:
	return char_lv_of(int(ck.get(job, 0)))

func char_kills_next() -> int:
	var n := char_lv()
	return 20 * n * n

const LEVEL_MAX := 5000
const WAVE_MAX := 100000

func xp_need() -> int:
	if level <= Data.XP_NEED.size(): return Data.XP_NEED[level - 1]
	return int(float(Data.XP_NEED[Data.XP_NEED.size() - 1]) * (1.0 + 0.05 * float(level - Data.XP_NEED.size())))

func gain_xp(n: int) -> void:
	if level >= LEVEL_MAX:
		xp = 0
		return
	xp += n
	while xp >= xp_need() and level < LEVEL_MAX:
		xp -= xp_need()
		level += 1
		atk_bonus += 1
		mag_bonus += 1
		pending_cards += 1
		auto_equip_best()
		if level % 10 == 0:
			show_tip(L("Monsters grow stronger as you go. Buy Life Earrings and gear from the shop (B)!"))
		if level == 30 and earrings < 2:
			Fx.popup_text(self, player_pos + Vector2(0, -110), L("Life Earring now available! Visit the shop (B)"), Color(1.0, 0.5, 0.6))
		refresh_power()
		stats[MAIN_STAT[job]] += 1
		refresh_power()
		player_hp = player_max
		sfx("note", 2.0, 1.2)
		var msg := L("LEVEL UP! Lv %d") % level
		for si in 4:
			if skill_unlock(si) == level: msg += L("  New skill: %s") % JOBS[job].skills[si][0]
		Fx.popup_text(self, player_pos + Vector2(0, -20), msg, Color(1.0, 0.95, 0.4))
		add_ring(player_pos, Color(1.0, 0.95, 0.4), 140.0, 0.6)

func on_enemy_died(e) -> void:
	enemies.erase(e)
	if e.trait_name == "split" and enemies.size() < Data.MAX_ALIVE + 20:
		for sp in 2:
			var ch := Enemy.new()
			ch.position = e.position + Vector2(randf_range(-30, 30), randf_range(-30, 30))
			ch.target = lantern_pos
			ch.setup("slime", wave)
			ch.max_hp = maxi(1, e.max_hp / 4)
			ch.hp = ch.max_hp
			ch.size_mult = 0.7
			ch.died.connect(on_enemy_died)
			ch.hit_lantern.connect(on_lantern_hit)
			ch.hit_player.connect(on_player_hit)
			add_child(ch)
			enemies.append(ch)
	var nowk := Time.get_ticks_msec()
	if e.kind == "boss":
		sfx("heavy", 4.0, 0.7)
	elif nowk - last_kill_ms > 40:
		sfx("crunch", -5.0 if e.kind != "ogre" else -1.0, randf_range(0.85, 1.15))
	last_kill_ms = nowk
	kill_streak += 1
	total_kills += 1
	var before_clv := char_lv()
	ck[job] = int(ck.get(job, 0)) + 1
	if char_lv() > before_clv:
		Fx.popup_text(self, player_pos + Vector2(0, -100), L("CHARACTER LV %d!") % char_lv(), Color(1.0, 0.85, 0.4))
		power_up_fx("", Color(1.0, 0.85, 0.4), true)
		refresh_power()
		ck_save()
	elif int(ck[job]) % 25 == 0: ck_save()
	kill_t = 1.5
	add_ring(e.position, Color(1.0, 0.95, 0.7), 60.0, 0.25)
	if enemies.size() < 60: Fx.sparks(self, e.position, Vector2.UP, true, Color(1.0, 0.8, 0.4))
	if kill_streak % 10 == 0:
		Fx.popup_text(self, player_pos + Vector2(0, -90), L("%d KILL COMBO!") % kill_streak, Color(1.0, 0.8, 0.2))
		cam_punch = maxf(cam_punch, 0.05)
		sfx("thump", 0.0, 1.2)
	match e.kind:
		"slime": gain_xp(1)
		"bat": gain_xp(2)
		"spider": gain_xp(3)
		"ogre": gain_xp(8)
		"archer": gain_xp(5)
		"boss": gain_xp(60)
	var gv := int(ceil({"slime": 2, "bat": 3, "spider": 4, "ogre": 12, "archer": 7, "boss": 150}[e.kind] * 0.5 * (1.0 + 0.15 * (wave - 1))))
	gold += gv
	if coin_fx.size() < 80: coin_fx.append({"from": e.position, "t": 0.0, "off": randf() * 0.1})
	if e.kind == "boss":
		boss_ref = null
		shake = 30.0
		sfx("boom", 6.0, 0.7)
		lantern_hp = mini(lantern_max, lantern_hp + int(lantern_max * 0.08))
		Fx.popup_text(self, e.position, "BOSS DOWN!", Color(1.0, 0.85, 0.3))
		if randf() < 0.03: drop_gear(true, e.position)
		if e.kind == "boss" and wave % Data.ACT_LEN == 0 and randf() < 0.3: drop_gear(true, e.position, true)
		var kinds2 := ["heal", "atk", "mag"]
		for bi in 3:
			apply_drop(kinds2[bi], e.position + Vector2(randf_range(-60, 60), randf_range(-40, 40)))
		return
	if randf() < 0.02: drop_gear(false, e.position)
	if randf() < drop_rate:
		var kinds := ["heal", "atk", "mag"]
		apply_drop(kinds[randi() % 3], e.position)

func gear_score(g: Dictionary) -> int:
	return int(g.atk) + int(g.mag)

func set_count(k: String) -> int:
	var n := 0
	for gk in gear:
		if str(gear[gk].get("set", "")) == k: n += 1
	return n

func has_legend() -> bool:
	for gk in gear:
		if bool(gear[gk].get("legend", false)): return true
	return false

# auto-equip rule: a better number is not enough if it would break a set or a legendary piece
func gear_better(g: Dictionary, old: Dictionary) -> bool:
	if old.is_empty(): return true
	var bonus := 0
	var gs := str(g.get("set", ""))
	var os := str(old.get("set", ""))
	if gs != "" and gs != os and set_count(gs) == 2: bonus += 1000000
	if os != "" and os != gs and set_count(os) == 3: bonus -= 1000000
	if bool(g.get("legend", false)) and not bool(old.get("legend", false)): bonus += 1000000
	if bool(old.get("legend", false)) and not bool(g.get("legend", false)): bonus -= 1000000
	return gear_score(g) + bonus > gear_score(old)

func on_skill_cast() -> void:
	# set / legendary effects change the shape of every skill
	if set_count("ember") >= 3: add_zone(player_pos + facing.normalized() * 90.0, 120.0, 3.0, int(adv_base() * 0.25), Color(1.0, 0.5, 0.15))
	if set_count("frost") >= 3:
		for e in living():
			if e.position.distance_to(player_pos) <= 280.0:
				e.stun_t = maxf(e.stun_t, 0.8)
				e.frozen = true
		add_ring(player_pos, Color(0.6, 0.9, 1.0), 280.0, 0.4)
	if set_count("storm") >= 3:
		var sl: Array = living()
		sl.sort_custom(func(a, c): return a.position.distance_to(player_pos) < c.position.distance_to(player_pos))
		for i in mini(3, sl.size()):
			beams.append({"a": player_pos + Vector2(0, -30), "b": sl[i].position, "t": 0.0, "life": 0.3})
			hit_enemy(sl[i], int(adv_base() * 0.5), (sl[i].position - player_pos).normalized(), 200.0, Color(0.6, 0.8, 1.0))
	if has_legend():
		var lp: Array = living()
		lp.shuffle()
		# job-specific legendary effect (12-13: the blue meteor belongs to the wizard only)
		for i in mini(3, lp.size()):
			if job == "wizard":
				meteors.append({"e": lp[i], "t": -0.1 * i, "pos": lp[i].position, "mini": true})
			elif job == "bowman":
				beams.append({"a": player_pos + Vector2(0, -30), "b": lp[i].position, "t": 0.0, "life": 0.25})
				hit_enemy(lp[i], int(adv_base() * 0.5), (lp[i].position - player_pos).normalized(), 120.0, Color(0.6, 1.0, 0.5))
			else:
				add_ring(lp[i].position, Color(1.0, 0.35, 0.25), 70.0, 0.3)
				hit_enemy(lp[i], int(adv_base() * 0.5), (lp[i].position - player_pos).normalized(), 220.0, Color(1.0, 0.45, 0.3))

func drop_gear(epic: bool, pos: Vector2, legend := false) -> void:
	# rare every 3rd wave, epic from bosses (3%): auto-equipped if better than the current piece in that slot
	var slot: String = GEAR_SLOTS[randi() % GEAR_SLOTS.size()]
	var tier_pow := 1.0 + 0.15 * wave
	var base: int = (24 if epic else 6) * 1
	var a := int(base * tier_pow * randf_range(0.8, 1.2))
	var m := int(base * tier_pow * randf_range(0.8, 1.2))
	var pool: Array = GEAR_EPIC if epic else GEAR_RARE
	var pi := randi() % pool.size()
	if pi % 3 == 1: m = int(m * 0.6); a = int(a * 1.35)
	elif pi % 3 == 2: a = int(a * 0.6); m = int(m * 1.35)
	var nm: String = "%s %s" % [pool[pi], slot]
	var gset := ""
	if epic:
		var sk: Array = Data.SETS.keys()
		gset = str(sk[randi() % sk.size()])
		nm = "%s %s" % [str(Data.SETS[gset].name).split(" ")[0], slot]
	var g := {"name": nm, "atk": a, "mag": m, "epic": epic, "slot": slot, "enh": 0, "ba": a, "bm": m, "req": maxi(1, int(wave * (1.1 if epic else 0.8)))}
	if gset != "": g["set"] = gset
	if legend:
		g["legend"] = true
		g["name"] = "Sovereign %s" % slot
		g["atk"] = int(a * 2.5)
		g["mag"] = int(m * 2.5)
		g["ba"] = g["atk"]
		g["bm"] = g["mag"]
		g.erase("set")
	place_gear(g, pos, epic)

func place_gear(g: Dictionary, pos: Vector2, epic: bool) -> void:
	var a: int = int(g.atk)
	var slot: String = str(g.slot)
	var col := Color(0.8, 0.4, 1.0) if epic else Color(0.4, 0.7, 1.0)
	var key: String = ""
	var worst := 1 << 60
	for k in slot_keys(slot):
		var o: Dictionary = gear.get(k, {})
		var sc2: int = -1 if o.is_empty() else gear_score(o)
		if sc2 < worst:
			worst = sc2
			key = str(k)
	var old: Dictionary = gear.get(key, {})
	if level >= int(g.get("req", 1)) and (old.is_empty() or gear_better(g, old)):
		if not old.is_empty():
			atk_bonus -= int(old.atk)
			mag_bonus -= int(old.mag)
		gear[key] = g
		atk_bonus += a
		mag_bonus += int(g.mag)
		var sset := str(g.get("set", ""))
		if sset != "" and set_count(sset) == 3: Fx.popup_text(self, pos + Vector2(0, -40), L(str(Data.SETS[sset].name)) + " " + L("complete!"), Color(1.0, 0.85, 0.3))
		if bool(g.get("legend", false)): Fx.popup_text(self, pos + Vector2(0, -60), L("LEGENDARY!"), Color(1.0, 0.6, 0.1))
		Fx.popup_text(self, pos, L("%s %s equipped! ATK+%d MAG+%d") % [L("EPIC") if epic else L("RARE"), gname(g), a, int(g.mag)], col)
		cam_punch = maxf(cam_punch, 0.05 if epic else 0.02)
		add_ring(pos, col, 120.0 if epic else 70.0, 0.5)
		sfx("rise", 0.0, 1.3 if epic else 1.0)
		power_up_fx("ATK +%d" % a, col, epic)
	else:
		if bag.size() < BAG_CAP:
			bag.append(g)
			Fx.popup_text(self, pos, L("%s %s -> bag (weaker)") % [L("EPIC") if epic else L("RARE"), gname(g)], Color(0.7, 0.7, 0.8))
		else:
			gold += sell_price(g)
			Fx.popup_text(self, pos, L("Bag full: sold %s +%dg") % [gname(g), sell_price(g)], Color(1.0, 0.85, 0.3))

func apply_drop(kind: String, pos: Vector2) -> void:
	sfx("note", -6.0, 1.5)
	match kind:
		"heal":
			var heal := maxi(5, int(lantern_max * 0.03))
			lantern_hp = mini(lantern_max, lantern_hp + heal)
			Fx.popup_text(self, pos, L("Castle HP +%d") % heal, Color(0.4, 1.0, 0.5))
		"atk":
			atk_bonus += 1
			Fx.popup_text(self, pos, "ATK +1", Color(1.0, 0.7, 0.3))
		"mag":
			mag_bonus += 1
			Fx.popup_text(self, pos, "MAG +1", Color(0.5, 0.8, 1.0))

func update_items(delta: float) -> void:
	for it in items.duplicate():
		it.t += delta
		if it.kind == "coin":
			var dd: float = player_pos.distance_to(it.pos)
			if dd < 130.0: it.pos = it.pos.move_toward(player_pos, 750.0 * delta)
			if dd < 26.0:
				gold += it.val
				items.erase(it)
				sfx("hit", -14.0, 2.6)
			elif it.t > 15.0: items.erase(it)
			continue
		if it.t > 12.0:
			items.erase(it)
		elif player_pos.distance_to(it.pos) < 36.0:
			items.erase(it)
			sfx("note", -2.0, 1.5)
			match it.kind:
				"heal":
					var heal := maxi(5, int(lantern_max * 0.03))
					lantern_hp = mini(lantern_max, lantern_hp + heal)
					Fx.popup_text(self, it.pos, L("Castle HP +%d") % heal, Color(0.4, 1.0, 0.5))
				"atk":
					atk_bonus += 1
					Fx.popup_text(self, it.pos, "ATK +1", Color(1.0, 0.7, 0.3))
				"mag":
					mag_bonus += 1
					Fx.popup_text(self, it.pos, "MAG +1", Color(0.5, 0.8, 1.0))

func sfx(kind: String, db := 0.0, pitch := 1.0) -> void:
	if not is_inside_tree() or not sounds.has(kind) or DisplayServer.get_name() == "headless": return
	var p := AudioStreamPlayer.new()
	p.stream = sounds[kind]
	p.volume_db = db
	p.pitch_scale = pitch
	add_child(p)
	p.play()
	p.finished.connect(p.queue_free)

func castle_max(w: int) -> int:
	# tracks monster damage growth (1.14/wave up to wave 150, then polynomial)
	var gw: float = pow(1.14, mini(maxi(w - 1, 0), 150))
	if w > 151: gw *= pow(float(w) / 151.0, 6.0)
	# early waves: castle must survive at least ~6 enemy hits, fading out between wave 10 and 20
	var est_hit: float = 10.5 * pow(1.095, float(maxi(w - 1, 0)))
	var floor_hp: float = 14.0 * est_hit * clampf((20.0 - float(w)) / 10.0, 0.0, 1.0) * castle_mult * keep_hp_mult()
	return maxi(13, int(1.3 * minf(maxf(15.0 * 0.3 * gw * castle_mult * keep_hp_mult() * (2.0 if w < 20 else 1.0), floor_hp), 4.0e18)))

func start_night() -> void:
	phase = "night"
	wave += 1
	Fx.res_wave = wave
	if theme_idx() != cur_theme:
		cur_theme = theme_idx()
		Fx.popup_text(self, player_pos + Vector2(0, -110), L("ZONE: %s") % L(THEMES[cur_theme].name), Color(1.0, 0.9, 0.5))
		flash_t = 0.2
		cam_punch = 0.06
	if wave % 10 == 0 and wave > 0:
		show_tip(L("Monsters grow stronger as you go. Buy Life Earrings and gear from the shop (B)!"))
	music_pen = 0.0
	refresh_power()
	var old_max := lantern_max
	lantern_max = castle_max(wave)
	lantern_hp += lantern_max - old_max
	to_spawn = int(minf(Data.COUNT_BASE * pow(Data.COUNT_GROW, mini(wave - 1, 120)) * (1.0 + 0.3 * exp(-float(wave - 1) / 4.5)), 300.0 + 60.0 * sqrt(float(wave))))
	if (wave - 1) % Data.ACT_LEN == 0:
		var ai_: Dictionary = Data.ACTS[act_idx() % Data.ACTS.size()]
		Fx.popup_text(self, player_pos + Vector2(0, -150), L("ACT %d: %s") % [act_idx() + 1, L(str(ai_.name))], Color(1.0, 0.85, 0.4))
		Fx.popup_text(self, player_pos + Vector2(0, -122), L(str(ai_.new)), Color(0.9, 0.9, 1.0))
		show_tip(L(str(ai_.new)))
	wave_total = to_spawn
	spawn_cd = 0.0
	if wave % 10 == 0: spawn_boss()
	if wave >= 2: spawn_mutants()
	drop_gear(false, lantern_pos + Vector2(0, 70))

func pick_kind() -> String:
	var kinds := ["slime"]
	if wave >= 3: kinds.append("bat")
	if wave >= 5: kinds.append("spider")
	if wave >= 11 and randf() < 0.35: return "archer"
	if wave >= 21 and randf() < 0.25: return "bomber"
	if wave >= 7 and randf() < 0.35: return "ogre"
	return kinds[randi() % kinds.size()]

func apply_act_traits(e) -> void:
	if e.kind == "boss": return
	var ai_n := act_idx()
	if act_fx() == "swift": e.speed *= 1.12
	# from act 4 on, new monster traits are mixed in (and kept in later acts)
	var pool: Array = []
	if ai_n >= 3: pool.append("split")
	if ai_n >= 4: pool.append("shield")
	if ai_n >= 5: pool.append("blink")
	if pool.is_empty() or randf() > 0.3 + 0.05 * minf(float(ai_n), 6.0): return
	e.trait_name = str(pool[randi() % pool.size()])
	match e.trait_name:
		"shield": e.shield_hp = int(e.max_hp * 0.8)

func restart_wave_from_pause() -> void:
	if phase != "night":
		Fx.popup_text(self, player_pos + Vector2(0, -60), L("Only during a wave"), Color(1.0, 0.7, 0.5))
		return
	paused = false
	pause_box.visible = false
	retry_wave()

func retry_wave(drop := 0) -> void:
	pending_skill = -1
	court.remaining = 0.0
	ult_shows.clear()
	quakes.clear()
	shocks.clear()
	Fx.halt = false
	for e in enemies: if is_instance_valid(e): e.queue_free()
	enemies.clear()
	notes.clear()
	meteors.clear()
	eshots.clear()
	bolts.clear()
	beams.clear()
	boss_ref = null
	cds = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
	player_hp = player_max
	shield_t = 0.0
	prayer_t = 0.0
	choosing = false
	card_box.visible = false
	over = false
	over_box.visible = false
	items.clear()
	music_pen = 0.0
	heal_cd = 5.0
	wave = maxi(wave - 1 - drop, 0)
	lantern_max = castle_max(wave)
	lantern_hp = lantern_max
	phase = "day"
	timer = 3.0
	to_spawn = 0
	player_pos = Vector2(1000, 619)

func cleric_pos() -> Vector2:
	return lantern_pos + Vector2(96, 76)

func update_cleric(delta: float) -> void:
	if job == "cleric": return
	cleric_cd -= delta
	heal_cd = maxf(0.0, heal_cd - delta)
	if heal_cd <= 0.0 and lantern_hp < lantern_max:
		var h := maxi(1, int(lantern_max * 0.05))
		lantern_hp = mini(lantern_max, lantern_hp + h)
		music_pen = minf(music_pen + 0.02, 0.9)
		heal_cd = 5.0
		sfx("note", -2.0, 1.8)
		Fx.popup_text(self, lantern_pos + Vector2(0, -30), L("Heal +%d") % h, Color(0.5, 1.0, 0.6))
	if cleric_cd <= 0.0 and not enemies.is_empty():
		var cands: Array = []
		for e in enemies:
			if not e.dead and e.position.distance_to(cleric_pos()) < 300.0: cands.append(e)
		cands.sort_custom(func(a, b): return a.position.distance_to(cleric_pos()) < b.position.distance_to(cleric_pos()))
		if not cands.is_empty():
			cleric_cd = 1.4
			sfx("note", -4.0, randf_range(0.9, 1.3))
			for i in mini(3, cands.size()):
				notes.append({"e": cands[i], "t": 0.0, "from": cleric_pos() + Vector2(0, -20), "pos": cleric_pos()})
	for n in notes.duplicate():
		n.t += delta / 0.35
		if is_instance_valid(n.e) and not n.e.dead:
			n.pos = n.from.lerp(n.e.position, clampf(n.t, 0.0, 1.0))
		if n.t >= 1.0:
			notes.erase(n)
			if is_instance_valid(n.e) and not n.e.dead:
				var dmg := maxi(1, int(round((6 + wave * 2 + mag_bonus) * (1.0 - music_pen))))
				n.e.take_hit(dmg, (n.e.position - cleric_pos()).normalized(), 90.0)
				Fx.damage_number(self, n.e.position, dmg)
				Fx.sparks(self, n.e.position, Vector2.UP, false)

func on_player_hit(d: int) -> void:
	if hurt_t > 0.0 or over: return
	if randf() < minf(0.4, 0.005 * stats.dex):
		hurt_t = 0.3
		Fx.popup_text(self, player_pos, "DODGE", Color(0.6, 1.0, 0.9))
		return
	var dmg := maxi(1, int(d * 0.95 * lerpf(0.4, 1.0, clampf(float(wave - 1) / 12.0, 0.0, 1.0)) * passive_taken() * (0.5 if shield_t > 0.0 else 1.0) * (1.0 - minf(0.3, 0.005 * stats.str))))
	player_hp -= dmg
	gim_add(10.0)
	hurt_t = 0.4
	calm_t = 0.0
	shake = maxf(shake, 6.0)
	Fx.popup_text(self, player_pos, "-%d" % dmg, Color(1.0, 0.3, 0.3))
	sfx("hit", -2.0, 0.7)
	if player_hp <= 0: end_game(false)

var eshots: Array = []
var vfx: Array = []

func vfx_add(kind: String, pos: Vector2, dir: Vector2, life: float, follow := false) -> void:
	if vfx.size() > 40: return
	vfx.append({"k": kind, "pos": pos, "dir": dir, "t": 0.0, "life": life, "seed": randf() * 10.0, "follow": follow, "pw": 1.0 + fx_power()})

func update_vfx(delta: float) -> void:
	for v in vfx.duplicate():
		v.t += delta
		if v.follow: v.pos = player_pos
		if v.k == "ibody" and shield_t <= 0.0 and v.t > 0.3: v.life = minf(v.life, v.t + 0.2)
		if v.t > v.life: vfx.erase(v)

func draw_portal(c: Vector2, k: float) -> void:
	if k <= 0.0: return
	draw_set_transform(c, 0.0, Vector2(0.55, 1.0))
	for pr in 3:
		draw_arc(Vector2.ZERO, (70.0 - pr * 16.0) * k, v_rot() + pr, v_rot() + pr + PI * 1.4, 18, Color(0.7 + 0.1 * pr, 0.4, 1.0, 0.9), 6.0 - pr)
	draw_circle(Vector2.ZERO, 30.0 * k, Color(0.15, 0.0, 0.3, 0.6))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func v_rot() -> float:
	return Time.get_ticks_msec() * 0.008

func draw_vfx() -> void:
	for v in vfx:
		var u: float = clampf(v.t / v.life, 0.0, 1.0)
		var pw: float = v.pw
		var gold := Color(1.0, 0.8, 0.25)
		match v.k:
			"palm":
				var fa: float = 1.0 - u
				for ri in 3:
					var rr: float = (60.0 + ri * 50.0) * pw * clampf(u * 2.0 - ri * 0.15, 0.0, 1.0)
					draw_arc(v.pos, rr, 0, TAU, 40, Color(1.0, 0.85, 0.3, fa), 7.0 - ri * 2)
				for j in 12:
					var an: float = j * TAU / 12.0 + v.seed
					draw_line(v.pos + Vector2.from_angle(an) * 20.0, v.pos + Vector2.from_angle(an) * (40.0 + 190.0 * pw * clampf(u * 2.0, 0.0, 1.0)), Color(1.0, 0.7, 0.2, fa), 4.0)
				# glowing palm print
				var pa: float = clampf(1.0 - u * 1.4, 0.0, 1.0)
				draw_circle(v.pos, 34 * pw, Color(1.0, 0.85, 0.3, 0.5 * pa))
				for fi in 5:
					var fan: float = -PI / 2.0 + (fi - 2) * 0.5
					draw_circle(v.pos + Vector2.from_angle(fan) * 44.0 * pw, 11 * pw, Color(1.0, 0.9, 0.5, 0.7 * pa))
			"claw":
				var perp := Vector2(-v.dir.y, v.dir.x)
				for ci in 3:
					var off: float = (ci - 1) * 34.0
					var prog: float = clampf((u * 1.6) - ci * 0.12, 0.0, 1.0)
					var ca: float = 1.0 - clampf((u - 0.5) / 0.5, 0.0, 1.0)
					var pts := PackedVector2Array()
					for k in 12:
						var kt: float = float(k) / 11.0 * prog
						var lat: float = off + sin(kt * PI) * 26.0 * (1.0 if ci != 1 else -1.0)
						pts.append(v.pos + v.dir * (30.0 + 260.0 * kt) + perp * lat)
					if pts.size() > 1:
						draw_polyline(pts, Color(1.0, 0.4, 0.1, 0.55 * ca), 16.0)
						draw_polyline(pts, Color(1.0, 0.7, 0.2, ca), 8.0)
						draw_polyline(pts, Color(1.0, 1.0, 0.9, ca), 3.0)
			"ibody":
				var ia: float = clampf(minf(v.t / 0.25, (v.life - v.t) / 0.25), 0.0, 1.0)
				var rot: float = v.t * 1.5
				var hexp := PackedVector2Array()
				for hk in 6:
					hexp.append(v.pos + Vector2.from_angle(rot + hk * TAU / 6.0) * (46.0 + 4.0 * sin(v.t * 6.0)))
				draw_circle(v.pos, 46, Color(1.0, 0.8, 0.25, 0.14 * ia))
				for hk in 6:
					draw_line(hexp[hk], hexp[(hk + 1) % 6], Color(1.0, 0.85, 0.35, 0.9 * ia), 4.0)
					draw_circle(hexp[hk], 5, Color(1.0, 1.0, 0.8, ia))
				draw_arc(v.pos, 60, rot, rot + PI * 1.2, 16, Color(1.0, 0.7, 0.2, 0.6 * ia), 3.0)
			"heaven":
				var beam: float = clampf(u / 0.3, 0.0, 1.0)
				var drop: float = clampf((u - 0.1) / 0.3, 0.0, 1.0)
				var fade: float = 1.0 - clampf((u - 0.7) / 0.3, 0.0, 1.0)
				# pillar of light from the sky
				draw_rect(Rect2(v.pos.x - 40 * pw * beam, v.pos.y - 900, 80 * pw * beam, 900), Color(1.0, 0.85, 0.4, 0.25 * fade))
				draw_rect(Rect2(v.pos.x - 16 * pw * beam, v.pos.y - 900, 32 * pw * beam, 900), Color(1.0, 0.95, 0.7, 0.5 * fade))
				# giant fist slamming down
				var fy: float = v.pos.y - 600.0 * (1.0 - drop * drop) - 40.0
				var fp := Vector2(v.pos.x, fy)
				if drop < 1.0 or u < 0.55:
					var fs: float = 70.0 * pw
					draw_circle(fp, fs * 1.4, Color(1.0, 0.7, 0.2, 0.3 * fade))
					draw_rect(Rect2(fp.x - fs * 0.6, fp.y - fs * 0.5, fs * 1.2, fs), Color(1.0, 0.82, 0.35, fade))
					for kn in 4:
						draw_circle(fp + Vector2((kn - 1.5) * fs * 0.3, fs * 0.5), fs * 0.18, Color(1.0, 0.9, 0.55, fade))
					draw_rect(Rect2(fp.x - fs * 0.35, fp.y - fs * 1.4, fs * 0.7, fs * 0.9), Color(0.9, 0.6, 0.2, fade))
				if drop >= 1.0:
					var ik: float = clampf((u - 0.4) / 0.6, 0.0, 1.0)
					draw_circle(v.pos, 40 + 160 * pw * ik, Color(1.0, 0.85, 0.4, 0.5 * (1.0 - ik)))
					draw_arc(v.pos, 50 + 220 * pw * ik, 0, TAU, 40, Color(1.0, 0.95, 0.7, 1.0 - ik), 8.0)
					for j in 10:
						var an: float = j * TAU / 10.0 + v.seed
						draw_line(v.pos + Vector2.from_angle(an) * 30.0, v.pos + Vector2.from_angle(an) * (60.0 + 200.0 * pw * ik), Color(1.0, 0.8, 0.3, 1.0 - ik), 5.0)
			"crescent":
				var cfade: float = 1.0 - clampf((u - 0.5) / 0.5, 0.0, 1.0)
				var cb: float = v.dir.angle()
				var csw: float = clampf(u * 2.5, 0.0, 1.0)
				var cc0: Vector2 = v.pos - v.dir * 30.0
				var crad: float = 170.0 * pw
				var ca0: float = cb - 1.15
				var ca1: float = ca0 + 2.3 * csw
				draw_arc(cc0, crad, ca0, ca1, 24, Color(1.0, 0.15, 0.08, 0.4 * cfade), 38.0)
				draw_arc(cc0, crad, ca0, ca1, 24, Color(1.0, 0.5, 0.15, 0.9 * cfade), 18.0)
				draw_arc(cc0, crad, ca0 + 0.1, ca1, 24, Color(1, 1, 1, cfade), 5.0)
				for ci3 in 5:
					var cpa: float = ca0 + 2.3 * (ci3 + 1) / 6.0
					draw_line(cc0 + Vector2.from_angle(cpa) * crad, cc0 + Vector2.from_angle(cpa) * (crad + 50.0 * csw), Color(1.0, 0.8, 0.4, cfade), 4.0)
			"warcry":
				for wi in 3:
					var wk: float = clampf(u * 1.6 - wi * 0.2, 0.0, 1.0)
					if wk <= 0.0: continue
					var wr: float = 290.0 * pw * wk
					for sg in 14:
						var sa: float = sg * TAU / 14.0 + wi * 0.22
						draw_arc(v.pos, wr, sa, sa + 0.28, 6, Color(1.0, 0.8, 0.3, 1.0 - wk), 12.0 - wi * 3.0)
				var wsk: float = clampf(u * 3.0, 0.0, 1.0)
				for ci4 in 3:
					var wca: float = v.dir.angle() + (ci4 - 1) * 0.35
					draw_line(v.pos + v.dir * 30.0, v.pos + Vector2.from_angle(wca) * (60.0 + 140.0 * wsk), Color(1.0, 0.9, 0.5, 1.0 - u), 6.0)
			"dome_blue", "dome_gold":
				var dcol := Color(0.55, 0.8, 1.0) if v.k == "dome_blue" else Color(1.0, 0.9, 0.5)
				var dr: float = float(v.dir.x) * clampf(u * 4.0, 0.0, 1.0)
				var dfade: float = 1.0 - clampf((u - 0.6) / 0.4, 0.0, 1.0)
				draw_circle(v.pos, dr, Color(dcol.r, dcol.g, dcol.b, 0.12 * dfade))
				for hr in 3:
					var hrad: float = dr * (0.4 + 0.3 * hr)
					var hpts := PackedVector2Array()
					for hk in 7:
						hpts.append(v.pos + Vector2.from_angle(hk * TAU / 6.0 + v.t * 0.6 * (1.0 if hr % 2 == 0 else -1.0)) * hrad)
					draw_polyline(hpts, Color(dcol.r, dcol.g, dcol.b, 0.85 * dfade), 3.0)
				for hk2 in 6:
					var ha2: float = hk2 * TAU / 6.0 + v.t * 0.6
					draw_line(v.pos + Vector2.from_angle(ha2) * dr * 0.4, v.pos + Vector2.from_angle(ha2) * dr, Color(1, 1, 1, 0.4 * dfade), 2.0)
			"dash":
				var dk2: float = 1.0 - u
				var dperp := Vector2(-v.dir.y, v.dir.x)
				for li in 9:
					var lo: float = (li - 4) * 11.0
					var l0: Vector2 = v.pos + dperp * lo
					draw_line(l0, l0 + v.dir * (280.0 - absf(lo) * 2.0), Color(0.8, 0.95, 1.0, 0.8 * dk2), 3.0)
				var dtip: Vector2 = v.pos + v.dir * 280.0
				draw_colored_polygon(PackedVector2Array([dtip + v.dir * 60.0, dtip + dperp * 26.0, dtip - dperp * 26.0]), Color(1, 1, 1, 0.9 * dk2))
			"bash":
				var bk: float = clampf(u * 2.0, 0.0, 1.0)
				var bp: Vector2 = v.pos + v.dir * (40.0 + 130.0 * bk)
				var bperp := Vector2(-v.dir.y, v.dir.x)
				var bs: float = 46.0 * pw
				var bfade: float = 1.0 - clampf((u - 0.6) / 0.4, 0.0, 1.0)
				draw_colored_polygon(PackedVector2Array([bp + bperp * bs, bp + bperp * bs + v.dir * bs * 0.4, bp + v.dir * bs * 1.3, bp - bperp * bs + v.dir * bs * 0.4, bp - bperp * bs]), Color(0.75, 0.82, 0.95, 0.95 * bfade))
				draw_line(bp - bperp * bs * 0.7 + v.dir * bs * 0.3, bp + bperp * bs * 0.7 + v.dir * bs * 0.3, Color(1.0, 0.8, 0.25, bfade), 5.0)
				draw_line(bp, bp + v.dir * bs * 1.0, Color(1.0, 0.8, 0.25, bfade), 5.0)
				if bk >= 1.0:
					for sj in 8:
						var sa2: float = v.dir.angle() + (sj - 3.5) * 0.35
						draw_line(bp + v.dir * bs, bp + v.dir * bs + Vector2.from_angle(sa2) * 70.0 * (u - 0.5) * 2.0, Color(1.0, 1.0, 0.8, bfade), 3.0)
			"banner":
				var ba: float = clampf(minf(u * 4.0, (1.0 - u) * 4.0), 0.0, 1.0)
				var btop: Vector2 = v.pos + Vector2(0, -150.0 * pw * clampf(u * 3.0, 0.0, 1.0))
				draw_line(v.pos + Vector2(0, 10), btop, Color(0.8, 0.8, 0.85, ba), 6.0)
				var flag := PackedVector2Array()
				for fi in 8: flag.append(btop + Vector2(fi * 9.0, sin(v.t * 10.0 + fi * 0.7) * 6.0))
				for fi in 8: flag.append(btop + Vector2((7 - fi) * 9.0, 40.0 + sin(v.t * 10.0 + (7 - fi) * 0.7) * 6.0))
				draw_colored_polygon(flag, Color(0.9, 0.2, 0.2, 0.95 * ba))
				draw_line(btop + Vector2(10, 20), btop + Vector2(50, 20), Color(1.0, 0.85, 0.3, ba), 4.0)
				for chv in 4:
					var cpp: float = fmod(u * 2.0 + chv * 0.25, 1.0)
					var cx: float = v.pos.x + (chv - 1.5) * 50.0
					var cy: float = v.pos.y + 20.0 - cpp * 120.0
					draw_polyline(PackedVector2Array([Vector2(cx - 14, cy + 10), Vector2(cx, cy), Vector2(cx + 14, cy + 10)]), Color(1.0, 0.85, 0.3, (1.0 - cpp) * ba), 5.0)
			"judge":
				var jfade: float = 1.0 - clampf((u - 0.75) / 0.25, 0.0, 1.0)
				for ji in 6:
					var jang: float = ji * TAU / 6.0 + v.seed
					var jt: float = clampf(u * 2.2 - ji * 0.1, 0.0, 1.0)
					var jtg: Vector2 = v.pos + Vector2.from_angle(jang) * 190.0 * pw
					var jtip: Vector2 = jtg + Vector2(0, -700.0 * (1.0 - jt * jt))
					draw_line(jtip + Vector2(0, -90), jtip, Color(1.0, 0.95, 0.7, 0.9 * jfade), 10.0)
					draw_line(jtip + Vector2(0, -90), jtip, Color(1, 1, 1, jfade), 4.0)
					draw_line(jtip + Vector2(-14, -90), jtip + Vector2(14, -90), Color(0.9, 0.7, 0.2, jfade), 5.0)
					if jt >= 1.0:
						for jr in 6:
							var jra: float = jr * TAU / 6.0
							draw_line(jtg + Vector2.from_angle(jra) * 10.0, jtg + Vector2.from_angle(jra) * (30.0 + 40.0 * (u - 0.5)), Color(1.0, 0.9, 0.5, jfade), 3.0)
				var jck: float = clampf((u - 0.5) * 3.0, 0.0, 1.0)
				if jck > 0.0:
					var jbt: Vector2 = v.pos + Vector2(0, -900.0 * (1.0 - jck * jck))
					draw_line(jbt + Vector2(0, -220), jbt, Color(1.0, 0.95, 0.7, 0.9 * jfade), 26.0)
					draw_line(jbt + Vector2(0, -220), jbt, Color(1, 1, 1, jfade), 9.0)
					draw_line(jbt + Vector2(-34, -220), jbt + Vector2(34, -220), Color(0.9, 0.7, 0.2, jfade), 9.0)
					if jck >= 1.0:
						draw_line(v.pos + Vector2(-340 * pw, 0), v.pos + Vector2(340 * pw, 0), Color(1, 1, 0.8, jfade), 14.0)
						draw_line(v.pos + Vector2(0, -340 * pw), v.pos + Vector2(0, 40), Color(1, 1, 0.8, jfade), 14.0)
			"trap":
				var tk: float = clampf(u * 3.0, 0.0, 1.0)
				var tr: float = float(v.dir.x)
				var tf: float = 1.0 - clampf((u - 0.7) / 0.3, 0.0, 1.0)
				for spk in 14:
					var spa: float = spk * TAU / 14.0
					var sbase: Vector2 = v.pos + Vector2.from_angle(spa) * tr * 0.85
					var sh: float = (34.0 + 12.0 * sin(spk * 1.7)) * tk * tf
					draw_colored_polygon(PackedVector2Array([sbase + Vector2(-7, 0), sbase + Vector2(7, 0), sbase + Vector2(0, -sh)]), Color(0.45, 0.85, 0.3, 0.95 * tf))
				for mp in 6:
					var mpa: float = mp * TAU / 6.0 + v.t
					draw_circle(v.pos + Vector2.from_angle(mpa) * tr * 0.5, 24.0 + 10.0 * sin(v.t * 3.0 + mp), Color(0.5, 0.9, 0.3, 0.14 * tf))
			"mark":
				var mk: float = 1.0 - u
				var mrr: float = 90.0 * (1.0 - clampf(u * 2.0, 0.0, 1.0) * 0.6)
				draw_arc(v.pos, mrr, v.t * 3.0, v.t * 3.0 + PI * 1.5, 20, Color(1.0, 0.15, 0.3, mk), 5.0)
				for mc in 4:
					var mca: float = mc * PI / 2.0
					draw_line(v.pos + Vector2.from_angle(mca) * (mrr + 16.0), v.pos + Vector2.from_angle(mca) * (mrr - 18.0), Color(1.0, 0.3, 0.4, mk), 4.0)
				draw_circle(v.pos, 7.0, Color(1.0, 0.1, 0.2, mk))
			"heal":
				for hi in 8:
					var hp2: float = fmod(u * 1.5 + hi * 0.125, 1.0)
					var hx: float = v.pos.x + sin(hi * 2.3) * 70.0
					var hy: float = v.pos.y + 30.0 - hp2 * 130.0
					var hcol := Color(0.4, 1.0, 0.55, 1.0 - hp2)
					draw_rect(Rect2(hx - 3, hy - 10, 6, 20), hcol)
					draw_rect(Rect2(hx - 10, hy - 3, 20, 6), hcol)
			"blessing":
				var bla: float = clampf(minf(u * 4.0, (1.0 - u) * 3.0), 0.0, 1.0)
				draw_set_transform(v.pos + Vector2(0, -70), 0.0, Vector2(1.0, 0.35))
				draw_arc(Vector2.ZERO, 46.0, 0, TAU, 28, Color(1.0, 0.9, 0.4, bla), 7.0)
				draw_arc(Vector2.ZERO, 38.0, 0, TAU, 28, Color(1, 1, 0.9, 0.6 * bla), 3.0)
				draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
				for bs2 in 10:
					var bpp: float = fmod(u * 1.2 + bs2 * 0.1, 1.0)
					draw_circle(v.pos + Vector2(sin(bs2 * 2.1) * 40.0, -70.0 + bpp * 90.0), 3.0, Color(1.0, 0.95, 0.6, (1.0 - bpp) * bla))
			"wrath":
				var wrk: float = clampf(u * 2.0, 0.0, 1.0)
				var wfd: float = 1.0 - u
				for wri in 10:
					var wang: float = wri * TAU / 10.0 + v.seed
					var wst: Vector2 = v.pos + Vector2.from_angle(wang) * 700.0 * (1.0 - wrk) + Vector2(0, -500.0 * (1.0 - wrk))
					draw_line(wst, v.pos, Color(1.0, 0.95, 0.6, 0.6 * wfd), 14.0)
				if u > 0.45:
					var wcl: float = (u - 0.45) / 0.55
					var wln: float = 520.0 * pw * clampf(wcl * 2.0, 0.0, 1.0)
					draw_line(v.pos + Vector2(-wln, 0), v.pos + Vector2(wln, 0), Color(1.0, 0.95, 0.7, 1.0 - wcl), 20.0)
					draw_line(v.pos + Vector2(0, -wln), v.pos + Vector2(0, wln), Color(1.0, 0.95, 0.7, 1.0 - wcl), 20.0)
					draw_line(v.pos + Vector2(-wln, 0), v.pos + Vector2(wln, 0), Color(1, 1, 1, 1.0 - wcl), 7.0)
					draw_line(v.pos + Vector2(0, -wln), v.pos + Vector2(0, wln), Color(1, 1, 1, 1.0 - wcl), 7.0)
			"blink":
				var bend: Vector2 = v.pos + v.dir * 300.0
				draw_portal(v.pos, 1.0 - clampf(u * 2.0, 0.0, 1.0))
				draw_portal(bend, clampf(u * 2.0, 0.0, 1.0) * (1.0 - clampf((u - 0.6) / 0.4, 0.0, 1.0)))
			"arcane":
				var arf: float = clampf(minf(u * 4.0, (1.0 - u) * 3.0), 0.0, 1.0)
				var apts := PackedVector2Array()
				for ak in 6: apts.append(v.pos + Vector2.from_angle(v.t * 2.0 + ak * TAU * 2.0 / 5.0) * 120.0 * pw)
				draw_polyline(apts, Color(0.75, 0.45, 1.0, arf), 4.0)
				for rk in 10:
					var rka: float = -v.t * 1.2 + rk * TAU / 10.0
					draw_rect(Rect2(v.pos + Vector2.from_angle(rka) * 140.0 * pw - Vector2(4, 4), Vector2(8, 8)), Color(0.9, 0.7, 1.0, arf))
			"frost":
				var fk: float = clampf(u * 2.5, 0.0, 1.0)
				if fk<=0.0: continue
				var ffd: float = 1.0 - clampf((u - 0.6) / 0.4, 0.0, 1.0)
				for fsi in 14:
					var fsa: float = fsi * TAU / 14.0 + v.seed
					var fdir := Vector2.from_angle(fsa)
					var fbase: Vector2 = v.pos + fdir * 40.0
					var ftip: Vector2 = v.pos + fdir * (40.0 + 225.0 * pw * fk * (0.7 + 0.3 * sin(fsi * 1.9)))
					var fperp := fdir.orthogonal() * 9.0
					draw_colored_polygon(PackedVector2Array([fbase + fperp, ftip, fbase - fperp]), Color(0.7, 0.92, 1.0, 0.9 * ffd))
					draw_line(fbase, ftip, Color(1, 1, 1, 0.7 * ffd), 2.0)
			"prayer":
				var pfa: float = clampf(minf(u * 4.0, (1.0 - u) * 4.0), 0.0, 1.0)
				draw_rect(Rect2(v.pos.x - 34, v.pos.y - 520, 68, 520), Color(1.0, 0.95, 0.6, 0.25 * pfa))
				draw_rect(Rect2(v.pos.x - 12, v.pos.y - 520, 24, 520), Color(1.0, 1.0, 0.9, 0.55 * pfa))
				for pn in 6:
					var pnp: float = fmod(v.t * 0.7 + pn * 0.17, 1.0)
					draw_circle(v.pos + Vector2(sin(pn * 2.4 + v.t) * 40.0, -pnp * 160.0), 4.0, Color(1.0, 1.0, 0.8, (1.0 - pnp) * pfa))
			"radiance":
				var rk2: float = clampf(u * 2.0, 0.0, 1.0)
				var rfd: float = 1.0 - clampf((u - 0.4) / 0.6, 0.0, 1.0)
				var rstar := PackedVector2Array()
				for si2 in 16:
					rstar.append(v.pos + Vector2.from_angle(si2 * TAU / 16.0 + v.seed) * (175.0 * pw * rk2 if si2 % 2 == 0 else 60.0 * rk2))
				draw_colored_polygon(rstar, Color(1.0, 1.0, 0.75, 0.55 * rfd))
				draw_polyline(rstar, Color(1, 1, 1, rfd), 3.0)
			"focus":
				for ffi in 9:
					var fph: float = fmod(u * 2.0 + ffi * 0.11, 1.0)
					var fx0: float = v.pos.x + (ffi - 4) * 11.0
					var fy0: float = v.pos.y + 26.0 - fph * 90.0
					var fw: float = 9.0 * (1.0 - fph)
					draw_colored_polygon(PackedVector2Array([Vector2(fx0 - fw, fy0), Vector2(fx0, fy0 - 28.0 * (1.0 - fph * 0.5)), Vector2(fx0 + fw, fy0)]), Color(1.0, 0.45 + 0.4 * fph, 0.1, 0.85 * (1.0 - fph)))
			"smoke":
				var sfd: float = 1.0 - u
				for smi in 7:
					var sma: float = smi * TAU / 7.0 + v.seed
					draw_circle(v.pos + Vector2.from_angle(sma) * (20.0 + 70.0 * u), 14.0 + 26.0 * u, Color(0.4, 0.25, 0.55, 0.4 * sfd))
			"fist_hit":
				var ffa: float = 1.0 - u
				var fk3: float = clampf(u * 3.0, 0.0, 1.0)
				for fxi in 2:
					var fxd := Vector2.from_angle(PI / 4.0 + fxi * PI / 2.0)
					draw_line(v.pos - fxd * 70.0 * pw * fk3, v.pos + fxd * 70.0 * pw * fk3, Color(1.0, 0.45, 0.1, ffa), 9.0)
					draw_line(v.pos - fxd * 55.0 * pw * fk3, v.pos + fxd * 55.0 * pw * fk3, Color(1, 0.95, 0.7, ffa), 3.0)
				draw_arc(v.pos, 30.0 + 90.0 * pw * fk3, 0, TAU, 28, Color(1.0, 0.6, 0.2, ffa), 6.0)
				draw_circle(v.pos, 26.0 * ffa, Color(1, 0.9, 0.6, 0.8 * ffa))
			"tornado":
				var tfa: float = 1.0 - clampf((u - 0.6) / 0.4, 0.0, 1.0)
				for tl in 5:
					var ty: float = -10.0 + tl * 24.0
					var tr: float = (36.0 + tl * 26.0) * pw
					var tph: float = v.t * 14.0 + tl * 0.9
					draw_set_transform(v.pos + Vector2(0, -ty * 0.4 + 30.0), 0.0, Vector2(1.0, 0.35))
					draw_arc(Vector2.ZERO, tr, tph, tph + PI * 1.3, 20, Color(1.0, 0.75 - tl * 0.08, 0.25, 0.85 * tfa), 7.0 - tl)
					draw_arc(Vector2.ZERO, tr * 0.8, tph + PI, tph + PI * 2.1, 16, Color(1, 1, 0.85, 0.6 * tfa), 3.0)
				draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			"x_slash":
				var xfa: float = 1.0 - clampf((u - 0.3) / 0.7, 0.0, 1.0)
				var xk: float = clampf(u * 4.0, 0.0, 1.0)
				for xi in 3:
					var xd := Vector2.from_angle(-0.7 + xi * 0.55 + v.seed * 0.01)
					var xp := Vector2(-xd.y, xd.x) * (xi - 1) * 14.0
					draw_line(v.pos + xp - xd * 90.0 * pw * xk, v.pos + xp + xd * 90.0 * pw * xk, Color(0.55, 0.2, 0.85, xfa), 7.0)
					draw_line(v.pos + xp - xd * 80.0 * pw * xk, v.pos + xp + xd * 80.0 * pw * xk, Color(0.95, 0.9, 1.0, xfa), 2.5)
				draw_circle(v.pos, 20.0 * xfa, Color(0.1, 0.0, 0.2, 0.7 * xfa))
			"volley":
				var vfa: float = 1.0 - u
				var vk: float = clampf(u * 2.5, 0.0, 1.0)
				for vi in 9:
					var va: float = v.dir.angle() + (vi - 4) * 0.12
					var vd := Vector2.from_angle(va)
					draw_line(v.pos + vd * 30.0, v.pos + vd * (60.0 + 330.0 * vk), Color(0.5, 1.0, 0.6, 0.8 * vfa), 3.0)
					draw_circle(v.pos + vd * (60.0 + 330.0 * vk), 5.0, Color(0.9, 1.0, 0.8, vfa))
				draw_arc(v.pos, 80.0 * vk, v.dir.angle() - 0.6, v.dir.angle() + 0.6, 14, Color(0.6, 1.0, 0.7, vfa), 5.0)
			"vanish":
				var nfa: float = 1.0 - u
				for ni in 10:
					var na: float = ni * TAU / 10.0 + v.seed
					var np2: Vector2 = v.pos + Vector2.from_angle(na) * (10.0 + 80.0 * u)
					draw_colored_polygon(PackedVector2Array([np2 + Vector2(0, -16.0 * nfa), np2 + Vector2(8.0 * nfa, 0), np2 + Vector2(0, 16.0 * nfa), np2 + Vector2(-8.0 * nfa, 0)]), Color(0.4, 0.15, 0.7, 0.8 * nfa))
				draw_circle(v.pos, 34.0 * nfa, Color(0.05, 0.0, 0.12, 0.6 * nfa))
			"pillar":
				var pla: float = 1.0 - clampf((u - 0.5) / 0.5, 0.0, 1.0)
				var plk: float = clampf(u * 4.0, 0.0, 1.0)
				draw_rect(Rect2(v.pos.x - 22.0 * pw, v.pos.y - 600.0 * plk, 44.0 * pw, 600.0 * plk), Color(1.0, 0.95, 0.6, 0.35 * pla))
				draw_rect(Rect2(v.pos.x - 8.0 * pw, v.pos.y - 600.0 * plk, 16.0 * pw, 600.0 * plk), Color(1, 1, 0.95, 0.9 * pla))
				draw_set_transform(v.pos, 0.0, Vector2(1.0, 0.4))
				draw_arc(Vector2.ZERO, 50.0 * pw * plk, 0, TAU, 24, Color(1.0, 0.85, 0.3, pla), 5.0)
				draw_arc(Vector2.ZERO, 30.0 * pw * plk, 0, TAU, 20, Color(1, 1, 0.9, pla), 3.0)
				draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			"sigil":
				var sga: float = 1.0 - clampf((u - 0.5) / 0.5, 0.0, 1.0)
				var sgk: float = clampf(u * 3.0, 0.0, 1.0)
				var sr: float = 60.0 * pw * sgk
				draw_arc(v.pos, sr, v.t * 6.0, v.t * 6.0 + TAU, 32, Color(0.4, 0.9, 1.0, sga), 4.0)
				var tri := PackedVector2Array()
				for ti in 3: tri.append(v.pos + Vector2.from_angle(ti * TAU / 3.0 - v.t * 5.0) * sr)
				tri.append(tri[0])
				draw_polyline(tri, Color(0.8, 0.5, 1.0, sga), 3.0)
				draw_circle(v.pos, 8.0 * sga, Color(1, 1, 1, sga))
			"curse_rune":
				var cra: float = 1.0 - clampf((u - 0.4) / 0.6, 0.0, 1.0)
				var crk: float = clampf(u * 2.0, 0.0, 1.0)
				draw_set_transform(v.pos + Vector2(0, 30), 0.0, Vector2(1.0, 0.45))
				for cri in 2:
					draw_arc(Vector2.ZERO, (120.0 + cri * 90.0) * pw * crk, v.t * (3.0 - cri * 5.0), v.t * (3.0 - cri * 5.0) + TAU, 40, Color(0.85, 0.1, 0.3, 0.9 * cra), 5.0 - cri * 2.0)
				for cgi in 8:
					var cga: float = cgi * TAU / 8.0 + v.t * 2.0
					draw_circle(Vector2.from_angle(cga) * 160.0 * pw * crk, 7.0, Color(1.0, 0.3, 0.4, cra))
				draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

var quakes: Array = []

func update_quakes(delta: float) -> void:
	for q in quakes.duplicate():
		q.t += delta
		var rad: float = quake_radius(q.t)
		while q.pulse < 3 and q.t >= 0.35 + 0.4 * q.pulse:
			q.pulse += 1
			for e in living():
				if e.position.distance_to(q.pos) <= rad + 20.0:
					hit_enemy(e, q.dmg, (e.position - q.pos).normalized(), 260.0, Color(0.85, 0.6, 0.3))
					e.stun_t = maxf(e.stun_t, 0.8)
			add_ring(q.pos, Color(0.8, 0.55, 0.3), rad, 0.4)
			shake = maxf(shake, 16.0 + 4.0 * q.pulse)
			sfx("boom", 2.0, 0.6 + 0.15 * q.pulse)
			if is_inside_tree(): Fx.hitstop(get_tree(), 0.05)
		if q.t > 2.0: quakes.erase(q)

func quake_radius(t: float) -> float:
	return 330.0 * clampf(t / 1.1, 0.0, 1.0)

func explode_bigfire(pos: Vector2, dmg: int) -> void:
	for e in living():
		var d: Vector2 = e.position - pos
		if d.length() < 210.0:
			var dd := int(dmg * (1.0 - 0.4 * d.length() / 210.0))
			hit_enemy(e, dd, d.normalized() if d.length() > 1.0 else Vector2.RIGHT, 600.0, Color(1.0, 0.5, 0.15))
	for ri in 3:
		add_ring(pos, Color(1.0, 0.45 + 0.2 * ri, 0.1), 230.0 - ri * 50.0, 0.4 + 0.1 * ri)
	Fx.sparks(self, pos, Vector2.UP, true, Color(1.0, 0.6, 0.2))
	shake = maxf(shake, 26.0)
	cam_punch = maxf(cam_punch, 0.07)
	sfx("boom", 6.0, 0.6)
	sfx("crasher", 0.0, 0.8)
	if is_inside_tree(): Fx.hitstop(get_tree(), 0.1)
	booms2.append({"pos": pos, "t": 0.0})

var booms2: Array = []
var barrier_hp := 0
var barrier_max := 1
var barrier_flash := 0.0
var barrier_idle := 0.0
const BARRIER_R := 290.0

func barrier_cap() -> int:
	# hut: very weak shield, grows with the keep ("full defense" at the citadel)
	return maxi(1, int(lantern_max * [0.12, 0.16, 0.2, 0.26, 0.33, 0.42, 0.52, 0.64, 0.78, 1.0][keep_stage]))

func update_barrier(delta: float) -> void:
	barrier_max = barrier_cap()
	barrier_hp = mini(barrier_hp, barrier_max)
	barrier_flash = maxf(0.0, barrier_flash - delta)
	barrier_idle += delta
	# regrows only after the castle has taken no damage for a while AND its green HP is full
	if barrier_idle > 4.0 and lantern_hp >= lantern_max and barrier_hp < barrier_max:
		barrier_hp = mini(barrier_max, barrier_hp + int(ceil(barrier_max * (0.04 + 0.008 * keep_stage) * delta)))
	Fx.barrier_r = BARRIER_R if barrier_hp > 0 else 0.0
	Fx.lantern_pos = lantern_pos

func refill_barrier() -> void:
	barrier_max = barrier_cap()
	barrier_hp = barrier_max
	Fx.barrier_r = BARRIER_R

func on_enemy_shot(origin: Vector2, dest: Vector2, dmg: int) -> void:
	if eshots.size() > 60: return
	eshots.append({"pos": origin, "dest": dest, "dir": (dest - origin).normalized(), "dmg": dmg, "life": 2.5})

var boss_bolts: Array = []
var boss_mt := 4.0
var boss_phase := 0
var boss_ult_t := 14.0
const BOSS_ULTS := ["Ravage", "Storm Cataclysm", "Iron Quake", "Hollow Nova", "Devour"]

func boss_phase_of(e) -> int:
	var r := float(e.hp) / float(maxi(e.max_hp, 1))
	return 3 if r <= 0.25 else (2 if r <= 0.5 else (1 if r <= 0.75 else 0))

func boss_strike(pos: Vector2, rad: float, warn: float, dmg: int) -> void:
	if boss_bolts.size() > 40: return
	boss_bolts.append({"pos": pos, "r": rad, "warn": warn, "t": 0.0, "dmg": dmg})

func spawn_mutants() -> void:
	for mi in 3:
		var e := Enemy.new()
		var ang := randf() * TAU
		e.position = (lantern_pos + Vector2.from_angle(ang) * randf_range(700.0, 900.0)).clamp(Vector2(90, 100), WORLD - Vector2(90, 90))
		e.target = lantern_pos
		var mt: String = ["melee", "mid", "ranged"][randi() % 3]
		e.setup({"melee": "spider", "mid": "bat", "ranged": "archer"}[mt], wave)
		e.make_mutant(mt)
		e.died.connect(on_enemy_died)
		e.hit_lantern.connect(on_lantern_hit)
		e.hit_player.connect(on_player_hit)
		e.shot.connect(on_enemy_shot)
		add_child(e)
		enemies.append(e)
	Fx.popup_text(self, player_pos + Vector2(0, -130), L("RARE MUTANTS!"), Color(0.9, 0.5, 1.0))

func update_mutants(delta: float) -> void:
	for e in enemies:
		if e.dead or not e.mutant or e.stun_t > 0.0: continue
		e.mskill_t -= delta
		if e.mskill_t > 0.0: continue
		e.mskill_t = randf_range(4.0, 6.0)
		e.start_swing()
		var md: int = maxi(1, int(e.atk_dmg * 2))
		match e.mtype:
			"melee":
				# ground slam: dash at you, shockwave where you stand
				var dv: Vector2 = (player_pos - e.position).normalized()
				e.knock = dv * 900.0
				boss_strike(player_pos, 120.0, 0.9, md)
				Fx.popup_text(self, e.position + Vector2(0, -90), L("GROUND SLAM"), Color(0.9, 0.5, 1.0))
			"mid":
				for i in 3: boss_strike(player_pos + Vector2.from_angle(randf() * TAU) * (0.0 if i == 0 else 110.0), 75.0, 0.9 + 0.2 * i, md)
				Fx.popup_text(self, e.position + Vector2(0, -90), L("HEX BOLTS"), Color(0.9, 0.5, 1.0))
			"ranged":
				var base: Vector2 = (player_pos - e.position).normalized()
				for i in 5:
					var dd: Vector2 = base.rotated((i - 2) * 0.18)
					on_enemy_shot(e.position, e.position + dd * 600.0, md)
				Fx.popup_text(self, e.position + Vector2(0, -90), L("VOLLEY"), Color(0.9, 0.5, 1.0))

func process_strikes(delta: float) -> void:
	for bb in boss_bolts.duplicate():
		bb.t += delta
		if bb.t >= bb.warn:
			boss_bolts.erase(bb)
			var top: Vector2 = bb.pos + Vector2(randf_range(-40, 40), -620.0)
			var pts: Array = [top]
			for k in 5:
				pts.append(top.lerp(bb.pos, (k + 1) / 6.0) + Vector2(randf_range(-26, 26), 0))
			pts.append(bb.pos)
			lightning.append({"pts": pts, "t": 0.0, "life": 0.4})
			add_ring(bb.pos, Color(0.7, 0.85, 1.0), bb.r * 1.2, 0.4)
			add_ring(bb.pos, Color(1.0, 1.0, 0.8), bb.r * 0.6, 0.25)
			Fx.sparks(self, bb.pos, Vector2.UP, true, Color(0.8, 0.9, 1.0))
			sfx("crack", 6.0, 1.3)
			shake = maxf(shake, 10.0)
			if Fx.player_visible and bb.pos.distance_to(player_pos) < bb.r:
				on_player_hit(bb.dmg)
			if bb.pos.distance_to(lantern_pos) < bb.r + 50.0:
				on_lantern_hit(capped_strike_dmg(bb.dmg))

# boss lightning can never take more than 8% of castle max HP per hit, nor 15% within any 3 seconds
var strike_log: Array = []
func capped_strike_dmg(d: int) -> int:
	var now := Time.get_ticks_msec() / 1000.0
	strike_log = strike_log.filter(func(x): return now - x[0] < 3.0)
	var used := 0
	for x in strike_log: used += int(x[1])
	var dd := mini(d, int(lantern_max * 0.08))
	dd = maxi(0, mini(dd, int(lantern_max * 0.15) - used))
	strike_log.append([now, dd])
	return dd

func update_boss_magic(delta: float) -> void:
	update_mutants(delta)
	process_strikes(delta)
	if boss_ref == null or not is_instance_valid(boss_ref) or boss_ref.dead:
		boss_phase = 0
		boss_mt = 4.0
		boss_ult_t = 14.0
		return
	var b = boss_ref
	var ph := boss_phase_of(b)
	if ph > boss_phase:
		boss_phase = ph
		boss_mt = 1.5
		var nm: String = ["", "THUNDER STRIKE!", "CHAIN SHOCK!", "THOR'S WRATH!"][ph]
		Fx.popup_text(self, b.position + Vector2(0, -200), nm, Color(0.7, 0.85, 1.0))
		flash_t = maxf(flash_t, 0.25)
		shake = maxf(shake, 14.0)
		sfx("boom", 6.0, 0.5)
		add_ring(b.position, Color(0.6, 0.8, 1.0), 360.0, 0.7)
	boss_mt -= delta
	var bd := maxi(1, int(b.atk_dmg))
	if ph >= 1 and boss_mt <= 0.0:
		boss_mt = [0.0, 6.0, 5.0, 4.0][ph]
		# thunder: strikes on you and around the castle
		var n := 2 + ph
		boss_strike(player_pos, 90.0, 1.1, bd * 2)
		for i in n:
			var tp := lantern_pos + Vector2.from_angle(randf() * TAU) * randf_range(60.0, 330.0)
			boss_strike(tp, 90.0, 1.0 + 0.15 * i, bd * 2)
		if ph >= 2:
			# chain shock: a wide blast around the boss
			boss_strike(b.position, 300.0, 1.4, bd * 3)
		if ph >= 3:
			for i in 8:
				boss_strike(player_pos + Vector2.from_angle(randf() * TAU) * randf_range(40.0, 260.0), 80.0, 1.5 + 0.12 * i, bd * 2)
	boss_ult_t -= delta
	if ph >= 2 and boss_ult_t <= 0.0:
		boss_ult_t = 18.0
		var bi: int = (maxi(wave, 10) / 10 - 1) % 5
		var un: String = BOSS_ULTS[bi]
		Fx.popup_text(self, b.position + Vector2(0, -230), un + "!", Color(1.0, 0.4, 0.3))
		sfx("roar_knight", 9.0, 0.55)
		shake = maxf(shake, 14.0)
		flash_t = maxf(flash_t, 0.2)
		var ud := bd * 6
		match bi:
			0:
				boss_strike(b.position, 460.0, 2.2, ud)
				boss_strike(player_pos, 140.0, 1.8, ud)
			1:
				for i in 16: boss_strike(lantern_pos + Vector2.from_angle(randf() * TAU) * randf_range(40.0, 420.0), 85.0, 1.4 + 0.1 * i, ud)
				boss_strike(player_pos, 100.0, 2.0, ud)
			2:
				for i in 12: boss_strike(lantern_pos + Vector2.from_angle(i * TAU / 12.0) * 200.0, 90.0, 1.6, ud)
				for i in 16: boss_strike(lantern_pos + Vector2.from_angle(i * TAU / 16.0 + 0.2) * 340.0, 90.0, 2.2, ud)
			3:
				boss_strike(lantern_pos, 380.0, 2.4, ud)
				boss_strike(player_pos, 160.0, 2.0, ud)
			4:
				boss_strike(player_pos, 150.0, 1.6, ud)
				boss_strike(player_pos + Vector2(120, 0), 120.0, 2.0, ud)
				boss_strike(player_pos + Vector2(-120, 0), 120.0, 2.4, ud)
				b.hp = mini(b.max_hp, b.hp + int(b.max_hp * 0.03))

func draw_boss_magic() -> void:
	for bb in boss_bolts:
		var p: float = clampf(bb.t / bb.warn, 0.0, 1.0)
		var bl := 0.5 + 0.5 * sin(Time.get_ticks_msec() * 0.02)
		draw_circle(bb.pos, bb.r, Color(0.5, 0.7, 1.0, 0.08 + 0.1 * p))
		draw_arc(bb.pos, bb.r, 0, TAU, 40, Color(0.8, 0.9, 1.0, 0.5 + 0.4 * bl), 3.0)
		draw_arc(bb.pos, bb.r * p, 0, TAU, 40, Color(1.0, 1.0, 0.7, 0.9), 2.0)

func update_eshots(delta: float) -> void:
	for sh in eshots.duplicate():
		sh.pos += sh.dir * 380.0 * delta
		sh.life -= delta
		var done: bool = sh.life <= 0.0
		if not done and barrier_hp > 0 and sh.pos.distance_to(lantern_pos) < BARRIER_R:
			on_lantern_hit(sh.dmg)
			add_ring(sh.pos, Color(0.6, 0.85, 1.0), 50.0, 0.2)
			done = true
		elif not done and Fx.player_visible and sh.pos.distance_to(player_pos) < 24.0:
			on_player_hit(sh.dmg)
			done = true
		elif not done and sh.pos.distance_to(lantern_pos) < 60.0:
			on_lantern_hit(sh.dmg)
			add_ring(sh.pos, Color(1.0, 0.5, 0.2), 60.0, 0.2)
			done = true
		if done: eshots.erase(sh)

func on_lantern_hit(d: int) -> void:
	var dd := int(d * 0.85 * (0.5 if shield_t > 0.0 else 1.0) * (0.7 if (job == "cleric" and song == 1) else 1.0))
	if barrier_hp > 0:
		barrier_hp -= dd
		barrier_flash = 0.25
		barrier_idle = 0.0
		if barrier_hp <= 0:
			barrier_hp = 0
			Fx.barrier_r = 0.0
			Fx.popup_text(self, lantern_pos + Vector2(0, -170), "BARRIER BROKEN!", Color(0.6, 0.85, 1.0))
			shake = maxf(shake, 14.0)
			add_ring(lantern_pos, Color(0.6, 0.85, 1.0), 320.0, 0.6)
			sfx("crack", 2.0, 0.8)
		return
	lantern_hp -= dd
	barrier_idle = 0.0
	shake = maxf(shake, 5.0)

func spawn_boss() -> void:
	var e := Enemy.new()
	e.position = Vector2(1100, 300)
	e.target = lantern_pos
	e.setup("boss", wave)
	e.died.connect(on_enemy_died)
	e.hit_lantern.connect(on_lantern_hit)
	e.hit_player.connect(on_player_hit)
	add_child(e)
	enemies.append(e)
	boss_ref = e
	Fx.popup_text(self, Vector2(1100, 420), "BOSS APPEARS!", Color(1.0, 0.3, 0.3))
	sfx("boom", 4.0, 0.6)

func spawn_enemy(ang := -99.0, gate_index := -1) -> void:
	var e := Enemy.new()
	if gate_index>=0:
		e.position = Court.gate(WORLD,gate_index,randf_range(-76.0,76.0))
	else:
		if ang < -50.0: ang = randf()*TAU
		e.position = (lantern_pos+Vector2.from_angle(ang)*randf_range(780.0,1000.0)).clamp(Vector2(90,100),WORLD-Vector2(90,90))
	e.target = lantern_pos
	e.setup(pick_kind(), wave)
	if wave >= 3 and randf() < 0.15: e.make_big()
	apply_act_traits(e)
	e.died.connect(on_enemy_died)
	e.hit_lantern.connect(on_lantern_hit)
	e.hit_player.connect(on_player_hit)
	e.shot.connect(on_enemy_shot)
	add_child(e)
	enemies.append(e)

var gim := 0.0          # knight rage 0..100
var combo := 0          # monk combo
var combo_t := 0.0
var combo_hold := 0.0
var song := 0           # cleric: 0 attack song, 1 guard song
var chorus_t := 0.0
var rapid_t := 0.0
var vcards: Dictionary = {}
var card_pow_n := 0
var lava_t := 6.0
var lava_marks: Array = []
var zones: Array = []
var kills_marked := 0

func vc(id: String) -> bool:
	return vcards.has(id)

func gim_add(v: float) -> void:
	if job != "knight": return
	var was := gim
	gim = minf(100.0, gim + v)
	if was < 100.0 and gim >= 100.0:
		Fx.popup_text(self, player_pos + Vector2(0, -90), L("RAGE FULL!"), Color(1.0, 0.3, 0.2))
		add_ring(player_pos, Color(1.0, 0.3, 0.2), 120.0, 0.4)
		sfx("rise", 0.0, 1.3)

func combo_add(n := 1) -> void:
	if job != "monk": return
	combo += n
	combo_t = Data.COMBO_WINDOW

func combo_speed() -> float:
	return 1.0 + minf(0.5, float(combo / 10) * 0.05) if job == "monk" else 1.0

func mark_enemy(e) -> void:
	if e.marked: return
	e.marked = true
	e.mark_t = 10.0
	add_ring(e.position, Color(0.75, 0.35, 1.0), 40.0, 0.25)

func meteor_cap() -> int:
	return Data.METEOR_CAP + 4 * int(vcards.get("w_cap", 0))

func add_zone(pos: Vector2, r: float, life: float, dmg: int, col: Color) -> void:
	zones.append({"pos": pos, "r": r, "t": life, "life": life, "dmg": dmg, "tick": 0.0, "col": col})

func update_zones(delta: float) -> void:
	for z in zones.duplicate():
		z.t -= delta
		z.tick -= delta
		if z.t <= 0.0:
			zones.erase(z)
			continue
		if z.tick <= 0.0:
			z.tick = 0.5
			for e in living():
				if e.position.distance_to(z.pos) <= z.r + body_r(e):
					e.take_hit(z.dmg, (e.position - z.pos).normalized(), 40.0)
					Fx.damage_number(self, e.position, z.dmg)

var tower_t := 1.5
var ward_t := 6.0
var nest_t := 12.0

func update_keep_skills(delta: float) -> void:
	if phase != "night" or not chosen or over: return
	if keep_stage >= 2:
		tower_t -= delta
		if tower_t <= 0.0:
			tower_t = 1.5
			var tg = nearest_enemy(false)
			if tg != null:
				var dv: Vector2 = (tg.position - lantern_pos).normalized()
				bolts.append({"pos": lantern_pos + dv * 60.0, "dir": dv, "dmg": maxi(1, int(adv_base() * 0.3)), "kind": "arrow", "life": 1.0, "ph": 0.0})
	if keep_stage >= 5:
		ward_t -= delta
		if ward_t <= 0.0:
			ward_t = 6.0
			if barrier_hp < barrier_cap():
				barrier_hp = mini(barrier_cap(), barrier_hp + int(barrier_cap() * 0.2))
				add_ring(lantern_pos, Color(0.6, 0.85, 1.0), 200.0, 0.4)
	if keep_stage >= 9:
		nest_t -= delta
		if nest_t <= 0.0 and not enemies.is_empty():
			nest_t = 12.0
			var best_dir := Vector2.RIGHT
			var best_n := -1
			for k in 8:
				var dv2 := Vector2.from_angle(k * TAU / 8.0)
				var cnt := 0
				for e in living():
					var rel: Vector2 = e.position - lantern_pos
					var pr := rel.dot(dv2)
					if pr > 0.0 and pr < 800.0 and absf(rel.cross(dv2)) < 90.0: cnt += 1
				if cnt > best_n:
					best_n = cnt
					best_dir = dv2
			beams.append({"a": lantern_pos, "b": lantern_pos + best_dir * 800.0, "t": 0.0, "life": 0.6})
			add_ring(lantern_pos, Color(1.0, 0.5, 0.2), 160.0, 0.5)
			for e in living():
				var rel2: Vector2 = e.position - lantern_pos
				var pr2 := rel2.dot(best_dir)
				if pr2 > 0.0 and pr2 < 800.0 and absf(rel2.cross(best_dir)) < 90.0:
					hit_enemy(e, int(adv_base() * 1.5), best_dir, 600.0, Color(1.0, 0.5, 0.2))
			shake = maxf(shake, 12.0)
			sfx("roar_monk", -4.0, 0.7)

func update_gimmicks(delta: float) -> void:
	if job == "monk":
		if combo_hold > 0.0:
			combo_hold -= delta
			combo_t = Data.COMBO_WINDOW
		elif combo > 0:
			combo_t -= delta
			if combo_t <= 0.0:
				combo = combo / 2 if vc("m_keep") else 0
				combo_t = Data.COMBO_WINDOW
	if job == "knight":
		if gim < 100.0: gim = maxf(0.0, gim - Data.RAGE_DECAY * delta)
		if vc("k_auto") and gim >= 100.0 and cds[0] <= 0.0 and level >= skill_unlock(0) and not enemies.is_empty():
			knight_q()
	chorus_t = maxf(0.0, chorus_t - delta)
	rapid_t = maxf(0.0, rapid_t - delta)
	var tm := 1.0
	if chorus_t > 0.0: tm *= 2.0
	if job == "knight" and gim >= 100.0: tm *= 1.25
	Fx.temp_mult = tm
	update_zones(delta)
	update_keep_skills(delta)
	if act_fx() == "lava" and phase == "night" and chosen and not over:
		lava_t -= delta
		if lava_t <= 0.0:
			lava_t = 9.0
			for li in 3:
				var lp := player_pos + Vector2.from_angle(randf() * TAU) * randf_range(60.0, 380.0)
				lava_marks.append({"pos": lp.clamp(Vector2(100, 110), WORLD - Vector2(100, 100)), "t": 1.2})
		for lm in lava_marks.duplicate():
			lm.t -= delta
			if lm.t <= 0.0:
				lava_marks.erase(lm)
				add_zone(lm.pos, 85.0, 2.5, int(30 + wave * 3), Color(1.0, 0.35, 0.05))
				add_ring(lm.pos, Color(1.0, 0.4, 0.1), 100.0, 0.4)
				shake = maxf(shake, 6.0)
				if lm.pos.distance_to(player_pos) < 85.0: on_player_hit(maxi(1, int(player_max * 0.06)))

func attack() -> void:
	match job:
		"knight": attack_melee(1.3, 25.0)
		"cleric": shoot("note")
		"ranger": attack_stab()
		"wizard": shoot("fire")
		"bowman": shoot("bow")
		_: attack_melee(1.15, 0.0)

func shoot(kind: String) -> void:
	swing_len = 0.25
	swing = 0.25
	atk_cd = 0.5 if kind == "note" else (0.5 if kind == "fire" else 0.3)
	var f := facing.normalized()
	var best = null
	var best_d := 700.0
	var cone := -2.0 if auto_on else 0.8
	for e in enemies:
		if e.dead: continue
		var d: Vector2 = e.position - player_pos
		if d.length() < best_d and d.normalized().dot(f) > cone:
			best = e
			best_d = d.length()
	if best != null:
		f = (best.position - player_pos).normalized()
		if job == "bowman" and best_d < 260.0:
			aim_mark = best
			aim_mark_t = 0.5
	if kind == "note":
		for i in 3:
			var ang := f.angle() + (i - 1) * 0.28
			bolts.append({"pos": player_pos + Vector2.from_angle(ang) * 24.0, "dir": Vector2.from_angle(ang), "dmg": 11 + mag_bonus, "kind": "note", "life": 1.0, "ph": randf() * 6.0, "pierce": level >= 20 or vc("c_bounce"), "hits": [], "sz": (1.2 + 0.1 * float((level - 20) / 10)) if level >= 20 else 1.0})
		sfx("harp", -4.0, randf_range(0.8, 1.6))
		sfx("harp", -9.0, randf_range(1.6, 2.2))
	elif kind == "fire":
		var sgn := 1.0 if face_x >= 0.0 else -1.0
		var src := player_pos + Vector2(sgn * 19.0, -34.0)
		bolts.append({"pos": src, "dir": (f * 700.0 + player_pos - src).normalized() if best == null else (best.position - src).normalized(), "dmg": 24 + int(mag_bonus * 2.0), "kind": "fire", "life": 1.1, "ph": 0.0})
		sfx("fireball", -2.0, randf_range(0.9, 1.2))
	elif kind == "bow":
		atk_cd = 0.32
		var ba := f.angle()
		if best == null: ba = facing.angle()
		else: ba = (best.position - bow_pos()).angle()
		fire_arrow(ba, 24 + atk_bonus * 2, 0.9, 1 + (1 if level >= 15 else 0) + (1 if rank >= 1 else 0), 1.0 + 0.1 * float(mini(rank, 2)))
		if rank >= 2: fire_arrow(ba + 0.12, 18 + atk_bonus * 2, 0.9, 1, 1.0)
		sfx("whoosh", -5.0, randf_range(1.4, 1.8))
	else:
		bolts.append({"pos": player_pos + f * 20.0, "dir": f, "dmg": 9 + atk_bonus, "kind": "arrow", "life": 0.9, "ph": 0.0})
		sfx("whoosh", -6.0, 1.3)

func bow_pos() -> Vector2:
	var sgn := 1.0 if face_x >= 0.0 else -1.0
	return player_pos + Vector2(sgn * 19.0, -24.0)

func fire_arrow(ang: float, dmg: int, life: float, pierce_n: int, sz: float, freeze := false) -> void:
	var dirv := Vector2.from_angle(ang)
	bolts.append({"pos": bow_pos() + dirv * 14.0, "o": bow_pos(), "dir": dirv, "dmg": dmg, "kind": "arrow", "life": life, "ph": 0.0, "pierce": true, "pierce_n": pierce_n, "hits": [], "sz": sz, "freeze": freeze})

func bow_power() -> void:
	if cds[0] > 0.0: return
	cds[0] = 5.0 * cdm()
	var b := adv_base()
	fire_arrow(facing.angle(), int(b * 1.8), 1.3, 9, 2.6)
	swing = 0.3
	swing_len = 0.3
	vfx_add("pillar", bow_pos(), facing.normalized(), 0.3)
	sfx("whoosh", 2.0, 0.8)
	sfx("crack", 0.0, 1.6)
	shake = maxf(shake, 8.0)
	Fx.popup_text(self, player_pos + Vector2(0, -50), "POWER SHOT!", Color(0.6, 1.0, 0.8))

func bow_rain() -> void:
	if cds[1] > 0.0: return
	cds[1] = 8.0 * cdm()
	var b := adv_base()
	for wv in 2:
		ult_q.append({"job": "bowman", "t": -0.3 * wv, "n": 14, "dmg": int(b * 0.7), "pierce": 3, "off": wv * 0.22 + randf() * 0.2, "fired": false, "sz": 1.3, "freeze": vc("b_ice")})
	vfx_add("volley", player_pos, facing.normalized(), 0.5)
	Fx.popup_text(self, player_pos + Vector2(0, -50), "ARROW RAIN", Color(0.6, 1.0, 0.8))

func bow_gale() -> void:
	if cds[2] > 0.0: return
	cds[2] = 6.0 * cdm()
	var f := facing.normalized()
	var start := player_pos
	player_pos = (player_pos - f * 240.0).clamp(Vector2(80, 90), WORLD - Vector2(80, 80))
	for i in 5: ghosts.append({"pos": start.lerp(player_pos, i / 5.0), "t": 0.0, "life": 0.35})
	vfx_add("vanish", start, f, 0.6)
	var b := adv_base()
	for k in 3: fire_arrow(f.angle() + (k - 1) * 0.16, int(b * 0.8), 1.0, 3, 1.3)
	move_buff_t = 2.0
	if vc("b_rapid"): rapid_t = 3.0
	sfx("vanish", 2.0)

func bow_sky() -> void:
	if cds[3] > 0.0: return
	var cands: Array = living()
	if cands.is_empty(): return
	cds[3] = 10.0 * cdm()
	cands.sort_custom(func(a, c): return a.position.distance_to(player_pos) < c.position.distance_to(player_pos))
	var b := adv_base()
	for i in mini(12, cands.size()):
		ult_q.append({"job": "bowman", "t": -0.06 * i, "tgt": cands[i], "fired": false, "dmg": int(b * 1.1), "pierce": 2, "sz": 1.4})
	sfx("rise", 0.0, 1.2)
	Fx.popup_text(self, player_pos + Vector2(0, -50), "SKY BARRAGE", Color(0.6, 1.0, 0.8))

func attack_stab() -> void:
	atk_cd = 0.4
	swing_len = 0.2
	var tgt = null
	var bd := 170.0
	for e in enemies:
		if e.dead: continue
		var dd: float = e.position.distance_to(player_pos)
		if dd < bd:
			bd = dd
			tgt = e
	if tgt != null:
		# blink behind the nearest monster, turn invisible, short area slash
		var to_castle: Vector2 = (lantern_pos - tgt.position).normalized()
		var behind: Vector2 = tgt.position - to_castle * 44.0
		for i in 4:
			ghosts.append({"pos": player_pos.lerp(behind, i / 4.0), "t": 0.0, "life": 0.3})
		player_pos = behind.clamp(Vector2(80, 90), WORLD - Vector2(80, 80))
		facing = (tgt.position - player_pos).normalized()
		if absf(facing.x) > 0.1: face_x = signf(facing.x)
		var dmg := (11 + atk_bonus) * 2
		if stealth_t > 0.0: dmg = int(dmg * 1.3)
		if tgt.kind == "boss": dmg *= 2
		if tgt.marked: dmg *= 2
		mark_enemy(tgt)
		stab_t = 0.2
		hit_enemy(tgt, dmg, facing, 260.0, Color(0.8, 0.5, 1.0))
		for e2 in enemies.duplicate():
			if e2.dead or e2 == tgt: continue
			var d3: Vector2 = e2.position - player_pos
			if d3.length() < 85.0 * reach_mult() + body_r(e2): hit_enemy(e2, int(dmg * 0.6), d3.normalized(), 200.0, Color(0.8, 0.5, 1.0))
		add_ring(player_pos, Color(0.7, 0.4, 1.0), 85.0, 0.25)
		Fx.popup_text(self, tgt.position, "BACKSTAB!", Color(0.8, 0.5, 1.0))
		sfx("hit", 1.0, 1.4)
		sfx("stab", 0.0, randf_range(0.9, 1.2))
		shake = maxf(shake, 7.0)
		if is_inside_tree(): Fx.hitstop(get_tree(), 0.05)
		stealth_t = 1.2
	else:
		stab_t = 0.15
		swing = 0.15
		for e in enemies:
			if e.dead: continue
			var d2: Vector2 = e.position - player_pos
			if d2.length() < 65.0 and (d2.length() < 30.0 or d2.normalized().dot(facing) > 0.2): hit_enemy(e, 10 + atk_bonus, d2.normalized(), 160.0)

func update_bolts(delta: float) -> void:
	for b in bolts.duplicate():
		var perp := Vector2(-b.dir.y, b.dir.x)
		var speed := 850.0 if b.kind == "arrow" else (620.0 if b.kind == "fire" else (400.0 if b.kind == "bigfire" else 480.0))
		var prevp: Vector2 = b.pos
		b.pos += b.dir * speed * delta
		if b.kind == "bigfire":
			b.life -= delta
			var hitb: bool = b.life <= 0.0
			for e in enemies:
				if not e.dead and e.position.distance_to(Geometry2D.get_closest_point_to_segment(e.position, prevp, b.pos)) < 48.0:
					hitb = true
					break
			if hitb:
				bolts.erase(b)
				explode_bigfire(b.pos, b.dmg)
			continue
		if b.kind == "note": b.pos += perp * cos(b.life * 14.0 + b.ph) * 120.0 * delta
		b.life -= delta
		var done: bool = b.life <= 0.0
		if not done:
			var pierce: bool = (b.kind == "note" or b.kind == "arrow") and bool(b.get("pierce", false))
			var rad := 28.0 if b.kind == "fire" else ((24.0 * float(b.get("sz", 1.0)) + 8.0) if pierce else 24.0)
			for e in enemies:
				if e.dead: continue
				if pierce and b.hits.has(e): continue
				if e.position.distance_to(Geometry2D.get_closest_point_to_segment(e.position, prevp, b.pos)) < rad:
					if pierce:
						var nh: int = b.hits.size()
						b.hits.append(e)
						var dist_m: float = 1.0 + minf(1.0, b.pos.distance_to(b.o) / 650.0) if b.has("o") else 1.0
						var pd: int = maxi(1, int(dist_m * b.dmg * [1.0, 0.8, 0.65, 0.5, 0.4, 0.35, 0.3, 0.25, 0.2, 0.2, 0.2, 0.2][mini(nh, 11)] if b.kind == "arrow" else b.dmg * [1.0, 0.7, 0.5, 0.2][mini(nh, 3)]))
						e.take_hit(pd, b.dir, 160.0)
						Fx.damage_number(self, e.position, pd)
						Fx.sparks(self, e.position, b.dir, nh == 0, Color(1.0, 0.95, 0.5))
						impact_sound(e.position, pd)
						add_ring(e.position, Color(1.0, 0.95, 0.5), 50.0 - 8.0 * nh, 0.25)
						if b.get("freeze", false):
							e.stun_t = maxf(e.stun_t, 1.2)
							e.frozen = true
						if b.hits.size() >= int(b.get("pierce_n", 4)):
							if vc("b_rico") and not b.get("child", false):
								for sa in [-0.7, 0.7]:
									var cb := Vector2.from_angle(b.dir.angle() + sa)
									bolts.append({"pos": b.pos, "o": b.pos, "dir": cb, "dmg": int(b.dmg * 0.5), "kind": "arrow", "life": 0.6, "ph": 0.0, "pierce": true, "pierce_n": 1, "hits": [e], "sz": 1.0, "child": true})
							done = true
							break
						continue
					var col := Color(1.0, 0.9, 0.6)
					if b.kind == "note": col = Color(1.0, 0.95, 0.5)
					if b.kind == "fire": col = Color(1.0, 0.5, 0.15)
					e.take_hit(b.dmg, b.dir, 160.0)
					Fx.damage_number(self, e.position, b.dmg)
					Fx.sparks(self, e.position, b.dir, b.kind == "fire", col)
					if b.kind == "fire":
						add_ring(b.pos, Color(1.0, 0.5, 0.15), 70.0, 0.3)
						sfx("boom", -6.0, 1.5)
						shake = maxf(shake, 4.0)
						for e2 in enemies:
							if e2 != e and not e2.dead and e2.position.distance_to(b.pos) < 70.0:
								var sd := int(b.dmg * 0.6)
								e2.take_hit(sd, (e2.position - b.pos).normalized(), 140.0)
								Fx.damage_number(self, e2.position, sd)
					impact_sound(e.position, int(b.dmg))
					done = true
					break
		if done: bolts.erase(b)

func body_r(e) -> float:
	return {"slime": 20.0, "bat": 18.0, "spider": 22.0, "archer": 18.0, "ogre": 34.0, "boss": 66.0}.get(e.kind, 18.0) * e.size_mult

func reach_mult() -> float:
	return minf(1.7, 0.85 + 0.03 * (level - 1) + 0.10 * rank + 0.015 * gear.size() + 0.05 * weapon_lv) * (2.0 if rank >= 2 else 1.0)

func atk_stage() -> int:
	# basic-attack growth stage by level: 1-9, 10-29, 30-59, 60+ (promotion ranks use the same breakpoints)
	return 3 if level >= 60 else (2 if level >= 30 else (1 if level >= 10 else 0))

const STAGE_REACH := [1.0, 1.15, 1.3, 1.5]
var atk_fx: Array = []  # knight basic-attack slash trails: {"a": angle, "t": 0..1, "st": stage, "dir": +1/-1}

func attack_melee(mult: float, reach_add: float) -> void:
	var c: Dictionary = COMBO[combo_i]
	atk_cd = (0.18 if combo_i < 2 else 0.4) * (0.5 if buff_t > 0.0 else 1.0)
	if buff_t > 0.0: mult *= 1.5
	var stg := atk_stage() if job == "knight" else 0
	var nhit := 1 + stg
	swing_len = 0.2 if job == "knight" else 0.12
	swing = swing_len
	punch_t = 0.16 if job == "monk" else 0.0
	sfx("slash" if job == "knight" else "punch", -3.0, randf_range(0.9, 1.2) - 0.07 * stg)
	combo_reset = 0.7
	var hit_any := false
	var finisher := combo_i == 2
	var direct := []
	var sreach: float = STAGE_REACH[stg]
	if job == "knight" and atk_fx.size() < 12:
		for k in nhit:
			atk_fx.append({"a": facing.angle() + (k - (nhit - 1) * 0.5) * 0.28, "t": -0.05 * k, "st": stg, "dir": 1.0 if (combo_i + k) % 2 == 0 else -1.0, "fin": finisher})
	for e in enemies.duplicate():
		if e.dead: continue
		var d: Vector2 = e.position - player_pos
		if d.length() <= (c.reach + reach_add) * reach_mult() * sreach + body_r(e) and (d.length() < 30.0 or d.normalized().dot(facing) > 0.2 or (job == "knight" and rank >= 2)):
			hit_any = true
			var dir := d.normalized()
			var dmgv := int(round(c.dmg * mult * (1.0 + 0.1 * stg))) + atk_bonus
			var per := maxi(1, int(round(float(dmgv) / nhit)))
			if finisher and job=="knight": direct.append(e)
			for k in nhit:
				e.take_hit(per, dir, c.force if k == 0 else 0.0)
				Fx.damage_number(self, e.position + Vector2(randf_range(-14, 14), -10.0 * k), per, finisher and k == nhit - 1)
			Fx.sparks(self, e.position, dir, finisher)
			hit_juice(e.position, dmgv * (3 if finisher else 1), Color(1.0, 0.9, 0.5))
	if hit_any:
		gim_add(4.0)
		combo_add(1)
		if finisher: sfx("thump", 2.0, 1.0 - 0.08 * stg)
		shake = maxf(shake, c.shake * (1.0 + 0.15 * stg))
		if job == "knight" and finisher:
			var echo := maxi(1, int((c.dmg * mult + atk_bonus) * (0.65 if court.bend else 1.0)))
			for other in court.cast(player_pos,facing,lantern_pos,enemies,direct):
				if other.dead: continue
				other.take_hit(echo,(other.position-lantern_pos).normalized(),100.0)
				Fx.damage_number(self,other.position,echo)
			if stg >= 2: add_ring(player_pos, Color(1.0, 0.8, 0.8), 90.0 + 40.0 * stg, 0.3)
			if stg >= 3:
				add_ring(player_pos, Color(1.0, 0.35, 0.3), 220.0, 0.45)
				shake = maxf(shake, 18.0)
	combo_i = (combo_i + 1) % 3

const REQ := {"wizard:Meteor": "Curse", "knight:Charge": "Iron Wall", "monk:Whirl": "Focus", "ranger:Shadow Clone": "Vanish"}
var cast_log := {}

func req_name(i: int) -> String:
	return REQ.get(job + ":" + str(JOBS[job].skills[i][0]), "")

func req_ok(i: int) -> bool:
	var r := req_name(i)
	if r == "": return true
	return cast_log.has(r) and Time.get_ticks_msec() / 1000.0 - float(cast_log[r]) < 10.0

func use_skill(i: int) -> void:
	if cds[i] > 0.0: return
	if level < skill_unlock(i):
		if cds[i] <= 0.0:
			Fx.popup_text(self, player_pos, L("Unlocks at Lv %d") % skill_unlock(i), Color(0.8, 0.8, 0.9))
			cds[i] = 1.0
		return
	if not req_ok(i):
		if cds[i] <= 0.0:
			Fx.popup_text(self, player_pos, L("Cast %s first!") % L(req_name(i)), Color(1.0, 0.6, 0.4))
			cds[i] = 0.7
		return
	var tier := skill_tier(i)
	Fx.skill_boost = (1.0 + 0.25 * float((skill_lv[i] - 1) % 10) + 1.5 * tier) * (1.0 + 0.06 * wave) * Fx.int_mult * (1.0 + 0.25 * rank)
	var chained := req_name(i) != ""
	if chained: Fx.skill_boost *= 1.5
	Fx.skill_t = 2.5
	var before: float = cds[i]
	cast(job, i)
	if cds[i] > before:
		on_skill_cast()
		cast_log[str(JOBS[job].skills[i][0])] = Time.get_ticks_msec() / 1000.0
		if chained: Fx.popup_text(self, player_pos + Vector2(0, -80), "COMBO x1.5!", Color(1.0, 0.85, 0.3))
	if cds[i] > before:
		var fl := mini(wave / 3, 4) + tier * 2 + (2 if rank >= 2 else 0)
		if tier >= 3:
			flash_t = maxf(flash_t, 0.1)
			Fx.hitstop(get_tree(), 0.06)
			for q in 12: Fx.sparks(self, player_pos + Vector2.from_angle(q * TAU / 12.0) * 90.0, Vector2.from_angle(q * TAU / 12.0), true, Color.from_hsv(fmod(0.1 + q * 0.07, 1.0), 0.6, 1.0))
		for r in fl: add_ring(player_pos, JOBS[job].col, 120.0 + 70.0 * r, 0.4 + 0.1 * r)
		if fl > 0:
			shake = maxf(shake, minf(4.0 + fl * 2.0, 16.0))
			Fx.popup_text(self, player_pos + Vector2(0, -60), "%s %s" % [evo_name(i), "I".repeat(tier + 1)], JOBS[job].col)

func adv_base() -> int:
	return int((50 + level * 8 + (mag_bonus if job == "wizard" or job == "cleric" else atk_bonus) * 2) * Fx.dmg_mult)

func adv_aoe(center: Vector2, radius: float, dmg: int, col: Color, stun := 0.0, kb := 500.0) -> void:
	if rank >= 2: radius *= 1.5
	for e in living():
		var d: Vector2 = e.position - center
		if d.length() <= radius:
			hit_enemy(e, dmg, d.normalized() if d.length() > 1.0 else Vector2.RIGHT, kb, col)
			if stun > 0.0:
				e.stun_t = stun
				e.frozen = col.b > col.r
	shake = maxf(shake, 8.0 + 8.0 * fx_power())
	sfx("boom", 0.0, 1.1)

func adv_line(length: float, width: float, dmg: int, col: Color, stun := 0.0) -> void:
	if rank >= 2:
		length *= 1.5
		width *= 1.5
	var f := facing.normalized()
	beams.append({"a": player_pos, "b": player_pos + f * length, "t": 0.0, "life": 0.35})
	for e in living():
		var rel: Vector2 = e.position - player_pos
		var pr := rel.dot(f)
		if pr > 0.0 and pr < length and absf(rel.cross(f)) < width:
			hit_enemy(e, dmg, f, 600.0, col)
			if stun > 0.0: e.stun_t = stun
	shake = maxf(shake, 7.0)
	sfx("crack", 2.0, 1.2)

func adv_strike(n: int, dmg: int, col: Color, strongest := false, pct := 0.0) -> void:
	var cands: Array = living()
	if strongest: cands.sort_custom(func(a, b): return a.max_hp > b.max_hp)
	else: cands.shuffle()
	for i in mini(n, cands.size()):
		var e = cands[i]
		var dd := dmg
		if pct > 0.0: dd = maxi(dmg, int(e.max_hp * (0.03 if e.kind == "boss" else pct)))
		beams.append({"a": e.position + Vector2(0, -420), "b": e.position, "t": 0.0, "life": 0.3})
		hit_enemy(e, dd, Vector2.DOWN, 300.0, col)
		Fx.sparks(self, e.position, Vector2.UP, true, col)
	shake = maxf(shake, 8.0)
	sfx("crack", 3.0, 0.9)

func use_adv(e: int) -> void:
	if cds[5+e] > 0.0: return
	Fx.skill_t = maxf(Fx.skill_t, 2.5)
	if level < ADV_LEVELS[e]:
		if cds[5 + e] <= 0.0:
			Fx.popup_text(self, player_pos, L("Unlocks at Lv %d") % ADV_LEVELS[e], Color(0.8, 0.8, 0.9))
			cds[5 + e] = 1.0
		return
	if cds[5 + e] > 0.0: return
	cds[5 + e] = float(ADV[job][e][1]) * cdm()
	var atier := skill_tier(4 + e)
	Fx.skill_boost = (1.0 + 0.2 * e + 0.25 * float((skill_lv[4 + e] - 1) % 10) + 1.5 * atier) * (1.0 + 0.06 * wave) * Fx.int_mult * (1.0 + 0.25 * rank)
	Fx.skill_t = 2.5
	var col: Color = JOBS[job].col
	var b := adv_base()
	var f := facing.normalized()
	Fx.popup_text(self, player_pos + Vector2(0, -60), evo_name(4 + e), col)
	on_skill_cast()
	match str(ADV[job][e][0]):
		"Palm Quake":
			adv_aoe(player_pos, 210.0, b, col, 0.6)
			vfx_add("palm", player_pos, f, 0.8)
		"Tiger Claw":
			adv_line(280.0, 60.0, int(b * 1.3), col)
			vfx_add("claw", player_pos, f, 0.55)
		"Iron Body":
			shield_t = 5.0
			player_hp = mini(player_max, player_hp + int(player_max * 0.3))
			add_ring(player_pos, col, 120.0, 0.5)
			vfx_add("ibody", player_pos, f, 5.0, true)
		"Heaven Fist":
			var hl: Array = living()
			hl.sort_custom(func(a, c): return a.max_hp > c.max_hp)
			if not hl.is_empty():
				vfx_add("heaven", hl[0].position, f, 1.0)
			adv_strike(1, b * 3, col, true, 0.4)
		"Whirlwind":
			whirl_t = 1.5 + 0.2 * atier
			whirl_tick = 0.0
			whirl_dmg = int(b * 0.35)
			whirl_ang = facing.angle()
		"Shield Bash":
			adv_line(170.0, 70.0, int(b * 1.1), col, 1.5)
			vfx_add("bash", player_pos, f, 0.6)
		"Rally":
			buff_t = 8.0
			player_hp = mini(player_max, player_hp + int(player_max * 0.4))
			vfx_add("banner", player_pos, f, 1.2, true)
		"Judgment Blade":
			adv_aoe(player_pos, 420.0, b * 4, col, 0.8, 900.0)
			vfx_add("judge", player_pos, f, 1.1)
		"Poison Dart":
			var cands: Array = living()
			cands.sort_custom(func(a, c): return a.position.distance_to(player_pos) < c.position.distance_to(player_pos))
			for i in mini(3, cands.size()):
				beams.append({"a": player_pos, "b": cands[i].position, "t": 0.0, "life": 0.3})
				hit_enemy(cands[i], int(b * 1.4), (cands[i].position - player_pos).normalized(), 300.0, col)
				cands[i].curse_t = 4.0
				cands[i].curse_fx = 0.8
			sfx("stab", 0.0, 1.2)
		"Shadow Step":
			var ls: Array = living()
			if ls.is_empty(): cds[5 + e] = 0.0; return
			ls.sort_custom(func(a, c): return a.max_hp > c.max_hp)
			var tg = ls[0]
			for gi in 5: ghosts.append({"pos": player_pos.lerp(tg.position, gi / 5.0), "t": 0.0, "life": 0.35})
			player_pos = (tg.position - (lantern_pos - tg.position).normalized() * 30.0).clamp(Vector2(80, 90), WORLD - Vector2(80, 80))
			hit_enemy(tg, int(b * 3), (tg.position - player_pos).normalized(), 400.0, col)
			sfx("assassin", 2.0)
		"Trap":
			adv_aoe(player_pos + f * 160.0, 150.0, int(b * 1.8), col, 1.5)
			vfx_add("trap", player_pos + f * 160.0, Vector2(150.0 * (1.5 if rank >= 2 else 1.0), 0), 1.0)
		"Death Mark":
			var lt: Array = living()
			if lt.is_empty(): cds[5 + e] = 0.0; return
			lt.sort_custom(func(a, c): return a.max_hp > c.max_hp)
			lt[0].curse_t = 8.0
			lt[0].curse_fx = 0.8
			vfx_add("mark", lt[0].position, f, 0.9)
			adv_strike(1, b * 2, col, true, 0.3)
		"Heal":
			lantern_hp = mini(lantern_max, lantern_hp + int(lantern_max * 0.25))
			player_hp = mini(player_max, player_hp + int(player_max * 0.4))
			vfx_add("heal", player_pos, f, 1.0, true)
			vfx_add("heal", lantern_pos, f, 1.0)
			sfx("note", 0.0, 1.5)
		"Smite": adv_strike(5, int(b * 1.5), col)
		"Blessing":
			buff_t = 8.0
			player_hp = mini(player_max, player_hp + int(player_max * 0.3))
			vfx_add("blessing", player_pos, f, 1.2, true)
			sfx("note", 0.0, 1.8)
		"Divine Wrath":
			adv_aoe(player_pos, 560.0, b * 4, col, 1.0, 800.0)
			vfx_add("wrath", player_pos, f, 1.1)
		"Big Fireball":
			bolts.append({"pos": player_pos + Vector2(0, -30) + f * 30.0, "dir": f, "dmg": int(b * 2.4), "kind": "bigfire", "life": 1.4, "ph": 0.0})
			sfx("fireball", 3.0, 0.55)
			sfx("whoosh", 0.0, 0.6)
			shake = maxf(shake, 6.0)
		"Earthquake":
			quakes.append({"pos": player_pos, "t": 0.0, "seed": randf() * 10.0, "dmg": int(b * 1.0), "pulse": 0})
			sfx("thump", 4.0, 0.5)
			shake = maxf(shake, 10.0)
		"Multishot":
			for mi in 7:
				fire_arrow(facing.angle() + (mi - 3) * 0.1, int(b * 0.9), 1.0, 3, 1.4)
			sfx("whoosh", 0.0, 1.4)
		"Arrow Storm":
			for wv in 3:
				ult_q.append({"job": "bowman", "t": -0.3 * wv, "n": 22, "dmg": int(b * 0.8), "pierce": 4, "off": wv * 0.14, "fired": false, "sz": 1.5})
			shake = maxf(shake, 10.0)
		"Blink":
			adv_aoe(player_pos, 150.0, b, col)
			vfx_add("blink", player_pos, f, 0.7)
			player_pos = (player_pos + f * 300.0).clamp(Vector2(80, 90), WORLD - Vector2(80, 80))
		"Arcane Storm":
			vfx_add("arcane", player_pos, f, 1.3, true)
			adv_strike(12, int(b * 1.5), col)

var ult_on := true
var ult_cd := 0.0
const ULT_POS := Vector2(1228, 580)
const ULT_NAMES := {"monk": "Dragon's Wrath", "knight": "Heaven Splitter", "ranger": "Phantom Requiem", "bowman": "Heaven Volley", "cleric": "Final Hymn", "wizard": "Starfall Doom"}

const ULT_LEVEL := 30

func use_ult() -> void:
	Fx.skill_t = maxf(Fx.skill_t, 3.0)
	if not ult_on or over or not chosen: return
	if level < ULT_LEVEL:
		if ult_cd <= 0.0:
			Fx.popup_text(self, player_pos, L("Unlocks at Lv %d") % ULT_LEVEL, Color(0.8, 0.8, 0.9))
			ult_cd = 1.0
		return
	if ult_cd > 0.0: return
	if player_hp < int(player_max * 0.3):
		Fx.popup_text(self, player_pos, L("Not enough HP"), Color(1.0, 0.5, 0.5))
		ult_cd = 1.0
		return
	var main_stat: int = int(stats[MAIN_STAT[job]])
	var dmg: int = player_hp + 2 * main_stat
	if job == "knight":
		dmg = int(dmg * (1.0 + gim / 100.0))
		gim = 0.0
	player_hp = maxi(1, int(player_max * 0.15))
	calm_t = 0.0
	ult_cd = 25.0 * cdm()
	var col: Color = JOBS[job].col
	var rad_u: float = 520.0 * (1.5 if rank >= 2 else 1.0)
	if job == "knight":
		# Absolute-defence bubble wraps the body, then bursts outward one second later
		ult_q.append({"job": "knight", "t": 0.0, "dmg": dmg, "col": col, "rad": rad_u, "fired": false})
		shield_t = maxf(shield_t, 1.4)
	elif job == "bowman":
		# the bow looses ring after ring of piercing arrows
		for wv in 4:
			ult_q.append({"job": "bowman", "t": -0.25 * wv, "n": 28, "dmg": int(dmg * 0.4), "pierce": 10, "off": wv * 0.11, "fired": false, "sz": 2.0})
	elif job == "monk":
		# fiery fists rain from the sky like meteors, one per enemy
		var order: Array = []
		for e in living():
			if (e.position - player_pos).length() <= rad_u * 1.4: order.append(e)
		order.sort_custom(func(a, b): return a.position.distance_to(player_pos) < b.position.distance_to(player_pos))
		order = order.slice(0, maxi(6, combo / 5))
		combo = 0
		for qi in order.size():
			ult_q.append({"job": "monk", "t": -(0.3 + minf(float(qi), 23.0) * 0.06), "dmg": dmg, "col": col, "e": order[qi], "fired": false})
	else:
		for e in living():
			var d: Vector2 = e.position - player_pos
			if d.length() <= rad_u:
				var ud := dmg
				if job == "ranger" and e.marked:
					ud = dmg * 2
					if e.hp <= e.max_hp * 0.4 and e.kind != "boss": ud = e.hp + 999
				hit_enemy(e, ud, d.normalized() if d.length() > 1.0 else Vector2.RIGHT, 700.0, col.lightened(0.4))
	start_ult_show(col)
	Fx.popup_text(self, player_pos + Vector2(0, -80), L(str(ULT_NAMES[job])), Color(1.0, 0.9, 0.5))
	Fx.popup_text(self, player_pos + Vector2(0, -40), "%s" % Fx.fmt(dmg), Color(1.0, 0.4, 0.3))
	flash_t = maxf(flash_t, 0.25)
	shake = maxf(shake, 20.0)
	cam_punch = maxf(cam_punch, 0.06)
	sfx("roar_" + ("ranger" if job == "bowman" else job), 9.0, 1.2 if job == "bowman" else 1.0)
	if is_inside_tree(): Fx.hitstop(get_tree(), 0.105, true)

var ult_shows: Array = []
var ult_q: Array = []

func update_ult_q(delta: float) -> void:
	for q in ult_q.duplicate():
		q.t += delta
		if q.job == "bowman":
			if q.t >= 0.0 and not q.fired:
				q.fired = true
				if q.has("tgt"):
					if is_instance_valid(q.tgt) and not q.tgt.dead:
						fire_arrow((q.tgt.position - bow_pos()).angle(), q.dmg, 1.2, q.pierce, q.sz)
				else:
					for ai in int(q.n):
						fire_arrow(float(ai) * TAU / float(q.n) + float(q.off), q.dmg, 1.1, q.pierce, q.sz, bool(q.get("freeze", false)))
				sfx("whoosh", -2.0, randf_range(1.0, 1.5))
				shake = maxf(shake, 6.0)
			if q.t > 0.05: ult_q.erase(q)
		elif q.job == "knight":
			if q.t >= 1.0 and not q.fired:
				q.fired = true
				for e in living():
					var d: Vector2 = e.position - player_pos
					if d.length() <= q.rad:
						hit_enemy(e, q.dmg, d.normalized() if d.length() > 1.0 else Vector2.RIGHT, 900.0, q.col.lightened(0.4))
				shake = maxf(shake, 34.0)
				flash_t = maxf(flash_t, 0.3)
				cam_punch = maxf(cam_punch, 0.1)
				sfx("boom", 6.0, 0.8)
			if q.t > 1.5: ult_q.erase(q)
		else:
			if q.t >= 0.55 and not q.fired:
				q.fired = true
				var te = q.e
				if is_instance_valid(te) and not te.dead:
					hit_enemy(te, q.dmg, Vector2.DOWN, 700.0, Color(1.0, 0.6, 0.2))
					add_ring(te.position, Color(1.0, 0.55, 0.15), 110.0, 0.4)
				shake = maxf(shake, 18.0)
				sfx("boom", 3.0, randf_range(0.8, 1.1))
				cam_punch = maxf(cam_punch, 0.05)
			if q.t > 0.9: ult_q.erase(q)

func start_ult_show(col: Color) -> void:
	var sc: float = 1.0 + fx_power() * 0.6 + 0.25 * rank
	var tg: Array = []
	for e in living():
		if e.position.distance_to(player_pos) <= 700.0 and tg.size() < 14: tg.append(e.position)
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var cracks: Array = []
	for ci in 12:
		var pts: Array = [Vector2.ZERO]
		var a: float = ci * TAU / 12.0 + rng.randf_range(-0.2, 0.2)
		var q := Vector2.ZERO
		for st in 8:
			a += rng.randf_range(-0.35, 0.35)
			q += Vector2.from_angle(a) * rng.randf_range(40.0, 70.0) * sc
			pts.append(q)
		cracks.append(pts)
	var life: float = 1.9 if job == "knight" else (2.1 if job == "monk" else 1.7)
	ult_shows.append({"job": (job + "_ult") if (job == "knight" or job == "monk") else job, "pos": player_pos, "t": 0.0, "life": life, "sc": sc, "col": col, "tg": tg, "cracks": cracks, "seed": rng.randf() * 100.0, "p1": false})

func update_ult_shows(delta: float) -> void:
	update_ult_q(delta)
	for u in ult_shows.duplicate():
		u.t += delta
		var k: float = u.t / u.life
		if u.job == "knight" and not u.p1 and k >= 0.3:
			u.p1 = true
			shake = maxf(shake, 34.0)
			flash_t = maxf(flash_t, 0.3)
			cam_punch = maxf(cam_punch, 0.1)
		elif u.job == "monk" and not u.p1 and k >= 0.62:
			u.p1 = true
			shake = maxf(shake, 30.0)
			flash_t = maxf(flash_t, 0.25)
		elif u.job == "cleric" and not u.p1 and k >= 0.35:
			u.p1 = true
			shake = maxf(shake, 22.0)
			flash_t = maxf(flash_t, 0.3)
		elif u.job == "ranger" and not u.p1 and k >= 0.5:
			u.p1 = true
			shake = maxf(shake, 26.0)
		if u.t > u.life: ult_shows.erase(u)

func draw_ult_shows() -> void:
	for u in ult_shows:
		var k: float = u.t / u.life
		var o: Vector2 = u.pos
		var sc: float = u.sc
		var fade: float = 1.0 - smoothstep(0.7, 1.0, k)
		match u.job:
			"knight_ult":
				var kt: float = u.t
				if kt < 1.0:
					var kc: float = clampf(kt / 0.35, 0.0, 1.0)
					var br: float = (70.0 + 12.0 * sin(kt * 18.0)) * sc * kc
					draw_circle(o, br, Color(0.5, 0.8, 1.0, 0.18 + 0.22 * kt))
					for si in 12:
						var sa: float = si * TAU / 12.0 + kt * 4.0
						draw_arc(o, br, sa, sa + 0.34, 8, Color(1.0, 0.95, 0.7, 0.9 * kc), 7.0)
					draw_arc(o, br + 8.0, 0, TAU, 40, Color(0.6, 0.85, 1.0, 0.8 * kc), 3.0)
					for pi2 in 10:
						var pa: float = pi2 * TAU / 10.0 + u.seed
						var pr2: float = lerpf(240.0, br, fmod(kt * 1.4 + pi2 * 0.1, 1.0))
						draw_circle(o + Vector2.from_angle(pa) * pr2, 4.0, Color(1.0, 0.95, 0.7, 0.8))
				else:
					var bk: float = clampf((kt - 1.0) / 0.9, 0.0, 1.0)
					var bf: float = 1.0 - bk
					var brad: float = 560.0 * sc * pow(bk, 0.55)
					draw_circle(o, brad, Color(0.6, 0.85, 1.0, 0.25 * bf))
					draw_arc(o, brad, 0, TAU, 64, Color(1, 1, 1, bf), 30.0 * bf + 3.0)
					draw_arc(o, brad * 0.88, 0, TAU, 64, Color(1.0, 0.9, 0.5, 0.8 * bf), 14.0 * bf + 2.0)
					draw_arc(o, brad * 0.7, 0, TAU, 64, Color(0.5, 0.8, 1.0, 0.6 * bf), 8.0 * bf)
					for ri in 24:
						var ra: float = ri * TAU / 24.0 + u.seed
						draw_line(o + Vector2.from_angle(ra) * brad * 0.85, o + Vector2.from_angle(ra) * brad * 1.05, Color(1, 1, 1, 0.8 * bf), 4.0)
			"monk_ult":
				var tg3: Array = u.tg
				for mi in tg3.size():
					var md: float = 0.3 + minf(float(mi), 23.0) * 0.06
					var mf: float = clampf((u.t - md) / 0.55, 0.0, 1.0)
					var mp: Vector2 = tg3[mi]
					if u.t < md - 0.05: continue
					if mf < 1.0:
						draw_circle(mp, 14.0 + 40.0 * mf * mf, Color(0.3, 0.05, 0.0, 0.25 + 0.3 * mf))
						draw_arc(mp, 24.0 + 40.0 * (1.0 - mf), 0, TAU, 20, Color(1.0, 0.6, 0.2, 0.5 + 0.4 * mf), 3.0)
						var moff := Vector2(-260, -720)
						var mh: Vector2 = mp + moff * (1.0 - mf * mf)
						for ti in 14:
							var tf: float = float(ti) / 14.0
							var tp: Vector2 = mh - moff.normalized() * tf * (120.0 + 240.0 * mf) + Vector2(sin(ti * 2.1 + u.t * 30.0) * 7.0 * tf, 0)
							var tr: float = 24.0 - 21.0 * tf
							draw_circle(tp, tr * 1.5, Color(1.0, 0.3, 0.05, 0.2 * (1.0 - tf)))
							draw_circle(tp, tr, Color(1.0, 0.65 + 0.3 * (1.0 - tf), 0.15, 0.7 * (1.0 - tf)))
						draw_circle(mh, 34.0, Color(1.0, 0.4, 0.05, 0.3))
						draw_circle(mh, 24.0, Color(0.25, 0.1, 0.08))
						for ki in 4:
							draw_circle(mh + Vector2((ki - 1.5) * 9.0, -16.0), 6.0, Color(0.35, 0.15, 0.1))
						draw_circle(mh, 14.0, Color(1.0, 0.8, 0.3, 0.9))
					else:
						var ek: float = clampf((u.t - md - 0.55) / 0.45, 0.0, 1.0)
						if ek < 1.0:
							draw_circle(mp, (30.0 + 80.0 * ek) * sc, Color(1.0, 0.5, 0.1, 0.6 * (1.0 - ek)))
							draw_circle(mp, (16.0 + 40.0 * ek) * sc, Color(1.0, 0.95, 0.6, 0.9 * (1.0 - ek)))
							draw_arc(mp, (40.0 + 110.0 * ek) * sc, 0, TAU, 24, Color(1.0, 0.7, 0.2, 1.0 - ek), 6.0)
							draw_rect(Rect2(mp.x - 12.0 * (1.0 - ek), mp.y - 150.0 * ek, 24.0 * (1.0 - ek), 150.0 * ek), Color(1.0, 0.6, 0.2, 0.5 * (1.0 - ek)))
			"monk":
				var hh: float = clampf(k / 0.6, 0.0, 1.0)
				for i in 46:
					var h2: float = hh - i * 0.011
					if h2 < 0.0: break
					var ang: float = u.seed + h2 * TAU * 1.6
					var rr: float = 40.0 + h2 * 430.0 * sc
					var bp: Vector2 = o + Vector2.from_angle(ang) * rr + Vector2(0, -h2 * 60.0)
					var sz: float = (30.0 - i * 0.45) * sc * 0.8
					draw_circle(bp, sz + 6.0, Color(1.0, 0.35, 0.05, 0.35 * fade))
					draw_circle(bp, sz, Color(1.0, 0.75 - i * 0.008, 0.2, 0.9 * fade))
					if i % 3 == 0: draw_circle(bp + Vector2(sz * 0.3, -sz * 0.3), sz * 0.35, Color(1.0, 0.95, 0.7, 0.8 * fade))
				if hh > 0.0 and hh < 1.0:
					var ha: float = u.seed + hh * TAU * 1.6
					var hp: Vector2 = o + Vector2.from_angle(ha) * (40.0 + hh * 430.0 * sc) + Vector2(0, -hh * 60.0)
					var hd: Vector2 = Vector2.from_angle(ha + 1.7)
					draw_circle(hp, 40.0 * sc * 0.8, Color(1.0, 0.6, 0.1))
					draw_line(hp, hp + hd.rotated(0.6) * 60.0 * sc, Color(1.0, 0.9, 0.5), 8)
					draw_line(hp, hp + hd.rotated(-0.6) * 60.0 * sc, Color(1.0, 0.9, 0.5), 8)
					draw_circle(hp + hd * 14.0, 7.0, Color(1.0, 0.1, 0.05))
				if k > 0.6:
					var bk: float = (k - 0.6) / 0.4
					draw_circle(o, 470.0 * sc * bk, Color(1.0, 0.6, 0.15, 0.4 * (1.0 - bk)))
					draw_arc(o, 470.0 * sc * bk, 0, TAU, 48, Color(1.0, 0.95, 0.6, 1.0 - bk), 14)
					for ri in 16:
						var ra: float = ri * TAU / 16.0
						draw_line(o + Vector2.from_angle(ra) * 100.0, o + Vector2.from_angle(ra) * (100.0 + 520.0 * sc * bk), Color(1.0, 0.8, 0.3, 1.0 - bk), 6)
			"knight":
				if k < 0.3:
					var dk: float = k / 0.3
					var tip: Vector2 = o + Vector2(0, -1000.0 + 1000.0 * dk * dk)
					var w: float = 60.0 * sc
					draw_colored_polygon(PackedVector2Array([tip, tip + Vector2(-w, -420), tip + Vector2(w, -420)]), Color(1.0, 0.95, 0.7, 0.95))
					draw_colored_polygon(PackedVector2Array([tip + Vector2(0, -30), tip + Vector2(-w * 0.4, -420), tip + Vector2(w * 0.4, -420)]), Color(1, 1, 1, 0.95))
					draw_line(tip + Vector2(0, -420), tip + Vector2(0, -1200), Color(1.0, 0.9, 0.5, 0.6), 18)
				else:
					var ik: float = (k - 0.3) / 0.7
					var bw: float = (110.0 * sc) * (1.0 - ik)
					draw_line(o + Vector2(0, -1400), o, Color(1.0, 0.9, 0.5, 0.5 * (1.0 - ik)), bw * 1.8)
					draw_line(o + Vector2(0, -1400), o, Color(1, 1, 1, 0.9 * (1.0 - ik)), bw * 0.7)
					var gk: float = minf(ik * 3.0, 1.0)
					for cr in u.cracks:
						var n: int = int(float(cr.size()) * gk)
						for pi in range(1, n):
							draw_line(o + cr[pi - 1], o + cr[pi], Color(1.0, 0.85, 0.4, fade), 10.0 - pi * 0.6)
							draw_line(o + cr[pi - 1], o + cr[pi], Color(1, 1, 1, fade), 3)
					draw_line(o + Vector2(-800, 0), o + Vector2(800, 0), Color(1, 1, 1, 0.9 * (1.0 - ik)), 14.0 * (1.0 - ik))
					draw_circle(o, 220.0 * sc * gk, Color(1.0, 0.8, 0.3, 0.3 * (1.0 - ik)))
			"ranger":
				var dk2: float = clampf(k / 0.5, 0.0, 1.0)
				draw_circle(o, 700.0, Color(0.05, 0.0, 0.1, 0.45 * (sin(k * PI))))
				for di in 18:
					var da: float = di * TAU / 18.0 + k * 2.0
					var dr: float = lerpf(560.0 * sc, 30.0, dk2 * dk2)
					var dp: Vector2 = o + Vector2.from_angle(da) * dr
					var inward: Vector2 = -Vector2.from_angle(da)
					draw_line(dp - inward * 40.0, dp + inward * 12.0, Color(0.75, 0.4, 1.0, fade), 5)
					draw_line(dp - inward * 40.0, dp + inward * 12.0, Color(1, 1, 1, fade), 2)
				if k > 0.5:
					var sk2: float = (k - 0.5) / 0.5
					var tg: Array = u.tg
					for ti in tg.size():
						var tl: float = sk2 * 2.0 - ti * 0.08
						if tl <= 0.0 or tl > 1.0: continue
						var tp: Vector2 = tg[ti]
						var ln: float = 70.0 * sc * minf(tl * 3.0, 1.0)
						for sgn in [-1.0, 1.0]:
							var dv := Vector2(1, sgn).normalized() * ln
							draw_line(tp - dv, tp + dv, Color(0.8, 0.45, 1.0, 1.0 - tl), 9)
							draw_line(tp - dv, tp + dv, Color(1, 1, 1, 1.0 - tl), 3)
					draw_arc(o, 600.0 * sk2 * sc, 0, TAU, 48, Color(0.7, 0.35, 1.0, 1.0 - sk2), 8)
			"cleric":
				var pk: float = clampf((k - 0.15) / 0.2, 0.0, 1.0)
				var pw: float = 150.0 * sc * pk * (1.0 - smoothstep(0.55, 1.0, k))
				draw_line(o + Vector2(0, -1400), o, Color(1.0, 0.95, 0.6, 0.35), pw * 1.6)
				draw_line(o + Vector2(0, -1400), o, Color(1.0, 1.0, 0.9, 0.9), pw * 0.6)
				var hr: float = 130.0 * sc
				for hi in 14:
					var ha2: float = hi * TAU / 14.0 + k * 2.5
					var hp2: Vector2 = o + Vector2(cos(ha2) * hr, sin(ha2) * hr * 0.4 - 190.0 * sc)
					var pts: PackedVector2Array = PackedVector2Array([hp2 + Vector2(0, -16), hp2 + Vector2(8, 0), hp2 + Vector2(0, 16), hp2 + Vector2(-8, 0)])
					draw_colored_polygon(pts, Color(1.0, 0.95, 0.6, 0.9 * fade))
				for wi in 2:
					var sg: float = 1.0 if wi == 0 else -1.0
					for fi in 7:
						var fa: float = -0.2 - fi * 0.2
						var fp: Vector2 = o + Vector2(sg * 20.0, -60.0 * sc)
						var ft: Vector2 = fp + Vector2(sg * cos(fa) * (120.0 + fi * 24.0) * sc * minf(k * 3.0, 1.0), sin(fa) * (120.0 + fi * 24.0) * sc * minf(k * 3.0, 1.0))
						draw_line(fp, ft, Color(1, 1, 1, 0.85 * fade), 8.0 - fi * 0.7)
				if k > 0.35:
					var wk: float = (k - 0.35) / 0.65
					draw_arc(o, 560.0 * sc * wk, 0, TAU, 48, Color(1.0, 0.95, 0.6, 1.0 - wk), 12)
					for fe in 14:
						var fx0: float = o.x + (fmod(u.seed * (fe + 3.0), 700.0) - 350.0)
						var fy0: float = o.y - 500.0 + wk * 650.0 + fe * 12.0
						draw_circle(Vector2(fx0, fy0), 5.0, Color(1.0, 1.0, 0.85, 0.8 * (1.0 - wk)))
			"bowman":
				draw_circle(o, 800.0, Color(0.0, 0.1, 0.08, 0.35 * sin(k * PI)))
				for ri in 5:
					var rk: float = clampf((k - ri * 0.08) / 0.6, 0.0, 1.0)
					if rk <= 0.0: continue
					draw_arc(o, 60.0 + 620.0 * sc * rk, 0, TAU, 56, Color(0.6, 1.0, 0.8, (1.0 - rk) * 0.9), 8.0 - ri)
				for ai in 28:
					var aa: float = ai * TAU / 28.0
					draw_line(o + Vector2.from_angle(aa) * (80.0 + 500.0 * k), o + Vector2.from_angle(aa) * (160.0 + 700.0 * k), Color(0.85, 1.0, 0.9, 1.0 - k), 4)
			"wizard":
				draw_circle(o, 800.0, Color(0.05, 0.0, 0.12, 0.35 * sin(k * PI)))
				var mr: float = 240.0 * sc * minf(k * 4.0, 1.0)
				for mi in 2:
					var rot: float = k * (3.0 if mi == 0 else -3.0)
					var poly := PackedVector2Array()
					for vi in 7: poly.append(o + Vector2.from_angle(rot + vi * TAU * 2.0 / 7.0 * (1 if mi == 0 else 3)) * mr)
					draw_polyline(poly, Color(1.0, 0.6, 0.9, 0.8 * fade), 4)
				draw_arc(o, mr, 0, TAU, 48, Color(1.0, 0.8, 1.0, 0.9 * fade), 5)
				var tg2: Array = u.tg
				var nm: int = 12 + int(rank) * 3
				for mt in nm:
					var dl: float = 0.1 + mt * 0.045
					var tl2: float = (u.t - dl) / 0.4
					var tpos: Vector2
					if tg2.size() > 0: tpos = tg2[mt % tg2.size()]
					else: tpos = o + Vector2.from_angle(mt * 2.4) * (140.0 + mt * 22.0)
					if tl2 < 0.0 or tl2 > 1.8: continue
					if tl2 <= 1.0:
						var mp: Vector2 = tpos + Vector2(-380.0, -900.0) * (1.0 - tl2)
						for tr in 8:
							draw_circle(mp - Vector2(-380.0, -900.0).normalized() * tr * 22.0, (26.0 - tr * 2.5) * sc * 0.8, Color(1.0, 0.45 + tr * 0.05, 0.1, 0.55 - tr * 0.06))
						draw_circle(mp, 24.0 * sc * 0.8, Color(1.0, 0.85, 0.5))
					else:
						var ek: float = tl2 - 1.0
						draw_circle(tpos, 90.0 * sc * ek, Color(1.0, 0.5, 0.15, 0.6 * (1.0 - ek)))
						draw_arc(tpos, 110.0 * sc * ek, 0, TAU, 24, Color(1, 0.9, 0.6, 1.0 - ek), 5)

func use_sub() -> void:
	if rank < 1 or sub_job == "" or cds[4] > 0.0: return
	var c0: float = cds[0]
	cds[0] = cds[4]
	Fx.skill_boost = 1.5 + 0.5 * rank
	Fx.skill_t = 2.5
	cast(sub_job, 0)
	if cds[0] > 0.0: link_bonus()
	cds[4] = cds[0]
	cds[0] = c0

func link_bonus() -> void:
	# the borrowed skill feeds your own class mechanic, so a class change is a new combo and not just one more skill
	match job:
		"knight": gim_add(25.0)
		"monk":
			combo_add(10)
		"ranger":
			var nl: Array = living()
			nl.sort_custom(func(a, c): return a.position.distance_to(player_pos) < c.position.distance_to(player_pos))
			for i in mini(3, nl.size()): mark_enemy(nl[i])
		"cleric":
			shield_t = maxf(shield_t, 1.0)
			lantern_hp = mini(lantern_max, lantern_hp + int(lantern_max * 0.03))
		"wizard":
			var wl: Array = living()
			wl.sort_custom(func(a, c): return a.position.distance_to(player_pos) < c.position.distance_to(player_pos))
			for i in mini(4, wl.size()):
				wl[i].curse_t = maxf(wl[i].curse_t, 5.0)
				wl[i].curse_fx = 0.8
		"bowman": rapid_t = maxf(rapid_t, 3.0)
	Fx.popup_text(self, player_pos + Vector2(0, -100), L("LINK!"), Color(0.6, 1.0, 0.9))

func cast(j: String, i: int) -> void:
	match j:
		"monk":
			match i:
				0: skill_single()
				1: skill_thunder()
				2: monk_focus()
				3: monk_whirl()
		"knight":
			match i:
				0: knight_q()
				1: knight_e()
				2: knight_r()
				3: knight_f()
		"ranger":
			match i:
				0: ranger_q()
				1: ranger_e()
				2: ranger_r()
				3: ranger_f()
		"cleric":
			match i:
				0: cleric_song()
				1: cleric_q()
				2: cleric_r()
				3: cleric_sanctum()
		"bowman":
			match i:
				0: bow_power()
				1: bow_rain()
				2: bow_gale()
				3: bow_sky()
		"wizard":
			match i:
				0: skill_meteor()
				1: skill_curse()
				2: wizard_e()
				3: wizard_r()

func fx_power() -> float:
	return clampf(float(level - 1) / 30.0 + 0.12 * rank + 0.05 * weapon_lv, 0.0, 1.0)

func add_ring(pos: Vector2, col: Color, max_r: float, life: float) -> void:
	if rings.size() > 90: return
	if rank >= 2: max_r *= 1.5
	var p := fx_power()
	col = Color.from_hsv(col.h, clampf(col.s * lerpf(0.45, 1.15, p), 0.0, 1.0), clampf(col.v * lerpf(0.85, 1.0, p), 0.0, 1.0), col.a)
	max_r *= lerpf(0.7, 1.3, p)
	if p > 0.5:
		rings.append({"pos": pos, "col": col.lightened(0.4), "r": max_r * 0.6, "t": 0.0, "life": life * 0.8})
	rings.append({"pos": pos, "col": col, "r": max_r, "t": 0.0, "life": life})

func update_fx(delta: float) -> void:
	update_ult_shows(delta)
	for lst in [rings, beams, slashes, ghosts, lightning]:
		for f in lst.duplicate():
			f.t += delta
			if f.t > f.life: lst.erase(f)

const WOPT := {
	"frost": ["Frost Edge", "Hits may freeze enemies."],
	"vamp": ["Vampiric", "Hits heal you."],
	"thunder": ["Storm", "Hits chain lightning to nearby enemies."],
	"exec": ["Executioner", "Extra damage to wounded enemies."],
	"giant": ["Giantbane", "Extra damage to bosses and giants."],
	"blast": ["Blast", "Hits may explode on nearby enemies."],
}
const WOPT_BY_JOB := {
	"monk": ["vamp", "frost", "thunder", "blast", "exec"],
	"knight": ["giant", "exec", "frost", "vamp", "blast"],
	"ranger": ["exec", "vamp", "frost", "thunder", "giant"],
	"cleric": ["vamp", "frost", "blast", "thunder", "giant"],
	"wizard": ["frost", "blast", "thunder", "exec", "giant"],
	"bowman": ["exec", "giant", "thunder", "frost", "vamp"],
}
var vamp_cd := 0.0
var crash_acc := 0.0

func weapon_opt() -> String:
	return str(WOPT_BY_JOB[job][clampi(weapon_tier(), 0, 4)])

func weapon_opt_pow() -> float:
	return 1.0 + 0.5 * float(weapon_tier()) + 0.04 * float(weapon_enh)

func hit_enemy(e, dmg: int, dir: Vector2, force: float, col := Color(1.0, 0.9, 0.5)) -> void:
	var wo := weapon_opt()
	var wp := weapon_opt_pow()
	if wo == "exec" and e.hp < e.max_hp * 0.3: dmg = int(dmg * (1.0 + 0.4 * wp))
	elif wo == "giant" and (e.kind == "boss" or e.big or e.mutant): dmg = int(dmg * (1.0 + 0.25 * wp))
	e.take_hit(dmg, dir, force)
	match wo:
		"frost":
			if randf() < minf(0.4, 0.08 * wp) and e.kind != "boss":
				e.stun_t = maxf(e.stun_t, 1.0 + 0.2 * float(weapon_tier()))
				Fx.popup_text(self, e.position + Vector2(0, -30), L("FREEZE"), Color(0.6, 0.9, 1.0))
				add_ring(e.position, Color(0.6, 0.9, 1.0), 60.0, 0.3)
		"vamp":
			if vamp_cd <= 0.0 and player_hp < player_max:
				vamp_cd = 0.15
				player_hp = mini(player_max, player_hp + maxi(1, int(player_max * 0.003 * wp)))
		"thunder":
			if randf() < minf(0.5, 0.12 * wp):
				var n := 0
				for o in living():
					if o == e or o.position.distance_to(e.position) > 240.0: continue
					o.take_hit(maxi(1, int(dmg * 0.5)), Vector2.RIGHT, 80.0)
					Fx.damage_number(self, o.position, maxi(1, int(dmg * 0.5)), false)
					lightning.append({"pts": [e.position, (e.position + o.position) * 0.5 + Vector2(randf_range(-20, 20), randf_range(-20, 20)), o.position], "t": 0.0, "life": 0.3})
					n += 1
					if n >= 2 + weapon_tier() / 2: break
		"blast":
			if randf() < minf(0.4, 0.1 * wp):
				add_ring(e.position, Color(1.0, 0.6, 0.2), 120.0, 0.35)
				for o in living():
					if o == e or o.position.distance_to(e.position) > 120.0: continue
					o.take_hit(maxi(1, int(dmg * 0.4)), (o.position - e.position).normalized(), 200.0)
					Fx.damage_number(self, o.position, maxi(1, int(dmg * 0.4)), false)
	Fx.damage_number(self, e.position, dmg, dmg >= 60)
	Fx.sparks(self, e.position, dir, dmg >= 60, col)
	hit_juice(e.position, dmg, col)

var last_imp_ms := 0
var last_kill_ms := 0
const CLASS_HIT := {"monk": "punch", "knight": "clang", "ranger": "thwip", "bowman": "thwip", "cleric": "chime", "wizard": "zap"}

func later_sfx(delay: float, kind: String, db: float, pitch: float) -> void:
	if not is_inside_tree(): return
	await get_tree().create_timer(delay, true, false, true).timeout
	sfx(kind, db, pitch)

func impact_sound(pos: Vector2, dmg: int) -> void:
	var now := Time.get_ticks_msec()
	if now - last_imp_ms < 45 and dmg < 150: return
	last_imp_ms = now
	var base: String = CLASS_HIT.get(job, "hit")
	var rp := randf_range(0.92, 1.1)
	var vol := clampf(-6.0 + float(dmg) * 0.01, -6.0, 2.0)
	if sounds.has("sig_" + job):
		sfx("sig_" + job, (vol - 2.0) if job == "cleric" else vol, rp)
	else:
		sfx(base, vol, rp)
	if job == "monk": sfx("thump", vol - 8.0, rp * 0.9)
	if boss_ref != null and is_instance_valid(boss_ref) and not boss_ref.dead and boss_ref.position.distance_to(pos) < 90.0:
		sfx("heavy", vol + 3.0, randf_range(0.9, 1.0))
	if dmg >= 150:
		later_sfx(0.045, "bassboom", clampf(float(dmg) * 0.004, 0.0, 6.0), randf_range(0.8, 0.95))
	if dmg >= 1000 and now - last_kill_ms > 250:
		later_sfx(0.09, "bignum", 0.0, randf_range(0.95, 1.05))

func hit_juice(pos: Vector2, dmg: int, col: Color) -> void:
	impact_sound(pos, dmg)
	if rings.size() < 30: add_ring(pos, col, 36.0 + minf(float(dmg), 400.0) * 0.18, 0.22)
	shake = maxf(shake, 2.0 + minf(float(dmg) * 0.012, 6.0))
	if dmg >= 30:
		cam_punch = maxf(cam_punch, minf(0.02 + dmg * 0.00008, 0.1))
		# bright cross-slash flash at the impact
		var an := randf() * TAU
		if beams.size() < 24: beams.append({"a": pos - Vector2.from_angle(an) * (30.0 + minf(float(dmg), 300.0) * 0.12), "b": pos + Vector2.from_angle(an) * (30.0 + minf(float(dmg), 300.0) * 0.12), "t": 0.0, "life": 0.12})

var cam_punch := 0.0
var flash_t := 0.0
var kill_streak := 0
var kill_t := 0.0

func living() -> Array:
	var out: Array = []
	for e in enemies:
		if not e.dead: out.append(e)
	return out

func monk_focus() -> void:
	if cds[2] > 0.0: return
	cds[2] = 12.0 * cdm()
	buff_t = 5.0
	combo_hold = 5.0
	sfx("rise", -2.0, 1.2)
	vfx_add("focus", player_pos, facing, 0.9, true)
	Fx.popup_text(self, player_pos, "FOCUS!", Color(1.0, 0.7, 0.3))

func monk_whirl() -> void:
	if cds[3] > 0.0: return
	cds[3] = 9.0 * cdm()
	for e in living():
		var d: Vector2 = e.position - player_pos
		if d.length() <= 170.0:
			e.stun_t = 0.8
			hit_enemy(e, 40 + atk_bonus * 2, d.normalized(), 700.0, Color(1.0, 0.7, 0.3))
	vfx_add("tornado", player_pos, facing, 0.8, true)
	for si in 3:
		slashes.append({"pos": player_pos, "dir": Vector2.from_angle(si * 2.1), "t": 0.0, "life": 0.35})
	sfx("whoosh", 2.0, 0.9)
	sfx("crack", 3.0, 1.2)
	shake = maxf(shake, 12.0)

func knight_f() -> void:
	if cds[3] > 0.0: return
	cds[3] = 9.0 * cdm()
	var f := facing.normalized()
	var start := player_pos
	player_pos = (player_pos + f * 280.0).clamp(Vector2(80, 90), WORLD - Vector2(80, 80))
	for i in 5:
		ghosts.append({"pos": start.lerp(player_pos, i / 5.0), "t": 0.0, "life": 0.35})
	for e in living():
		var pt := Geometry2D.get_closest_point_to_segment(e.position, start, player_pos)
		if e.position.distance_to(pt) < 60.0 + gim * 0.5:
			hit_enemy(e, int((70 + atk_bonus * 3) * (1.0 + gim / 100.0)), f, 900.0, Color(0.8, 0.9, 1.0))
			gim_add(3.0)
	vfx_add("dash", start, f, 0.4)
	sfx("whoosh", 3.0, 0.7)
	sfx("thump", 4.0)
	shake = maxf(shake, 14.0)

func ranger_f() -> void:
	if cds[3] > 0.0: return
	cds[3] = 10.0 * cdm()
	for e in living():
		if e.position.distance_to(player_pos) <= 210.0:
			e.stun_t = 1.8
	stealth_t = 3.0
	vfx_add("smoke", player_pos, facing, 0.7)
	var cn := mini(4, 2 + (1 if rank >= 2 else 0) + (1 if skill_lv[3] >= 20 else 0))
	clones.clear()
	for ci in cn:
		var ca := ci * TAU / float(cn) + randf()
		clones.append({"pos": player_pos + Vector2.from_angle(ca) * 50.0, "t": 6.0 + skill_tier(3) * 1.5, "cd": 0.2 + 0.15 * ci, "ang": ca})
	sfx("rise", 0.0, 0.7)
	Fx.popup_text(self, player_pos, "SHADOW CLONE", Color(0.7, 0.5, 0.9))

var whirl_t := 0.0
var whirl_tick := 0.0
var whirl_dmg := 0
var whirl_ang := 0.0

func update_whirl(delta: float) -> void:
	if whirl_t <= 0.0: return
	whirl_t -= delta
	whirl_tick -= delta
	var rad: float = 190.0 * (1.5 if rank >= 2 else 1.0)
	var col: Color = JOBS[job].col
	while whirl_tick <= 0.0:
		whirl_tick += 0.11
		whirl_ang += 1.1
		facing = Vector2.from_angle(whirl_ang)
		if absf(facing.x) > 0.1: face_x = signf(facing.x)
		swing = 0.12
		swing_len = 0.12
		slashes.append({"pos": player_pos, "dir": facing, "t": 0.0, "life": 0.22})
		for e in living():
			var d: Vector2 = e.position - player_pos
			if d.length() <= rad + body_r(e):
				hit_enemy(e, whirl_dmg, d.normalized() if d.length() > 1.0 else facing, 260.0, col.lightened(0.4))
		if beams.size() < 60:
			beams.append({"a": player_pos, "b": player_pos + facing * rad, "t": 0.0, "life": 0.12})
		sfx("slash", -1.0, randf_range(1.0, 1.5))
		shake = maxf(shake, 5.0)
	if whirl_t <= 0.0: add_ring(player_pos, col.lightened(0.3), rad, 0.3)

func update_clones(delta: float) -> void:
	for c in clones.duplicate():
		c.t -= delta
		if c.t <= 0.0:
			clones.erase(c)
			add_ring(c.pos, Color(0.5, 0.3, 0.8), 60.0, 0.3)
			continue
		var tgt = null
		var bd := 320.0
		for e in enemies:
			if e.dead: continue
			var dd: float = e.position.distance_to(c.pos) * (0.3 if e.marked else 1.0)
			if dd < bd:
				bd = dd
				tgt = e
		c.ang += delta * 1.5
		var home: Vector2 = player_pos + Vector2.from_angle(c.ang) * 60.0
		var goal: Vector2 = home if tgt == null else (tgt.position - (lantern_pos - tgt.position).normalized() * 36.0)
		c.pos = c.pos.lerp(goal, clampf(delta * 9.0, 0.0, 1.0))
		c.cd -= delta
		if tgt != null and c.cd <= 0.0 and c.pos.distance_to(tgt.position) < 90.0:
			c.cd = 0.45
			var cd_dmg := int((11 + atk_bonus) * 2 * (0.5 + 0.03 * skill_lv[3]))
			if tgt.kind == "boss": cd_dmg *= 2
			if tgt.marked: cd_dmg = int(cd_dmg * 1.6)
			if vc("r_venom"): mark_enemy(tgt)
			hit_enemy(tgt, cd_dmg, (tgt.position - c.pos).normalized(), 200.0, Color(0.7, 0.4, 1.0))
			ghosts.append({"pos": c.pos, "t": 0.0, "life": 0.25})
			add_ring(tgt.position, Color(0.7, 0.4, 1.0), 50.0, 0.2)

func cleric_judgment() -> void:
	if cds[2] > 0.0: return
	var pool := living()
	if pool.is_empty(): return
	cds[2] = 12.0 * cdm()
	pool.shuffle()
	for i in mini(6, pool.size()):
		var e = pool[i]
		vfx_add("pillar", e.position, Vector2.DOWN, 0.6)
		hit_enemy(e, 80 + mag_bonus * 3, Vector2.DOWN, 150.0, Color(1.0, 0.95, 0.6))
	sfx("crack", 4.0, 0.9)
	sfx("boom", 0.0, 1.1)
	shake = maxf(shake, 12.0)

func cleric_sanctum() -> void:
	if cds[3] > 0.0: return
	cds[3] = 14.0 * cdm()
	shield_t = maxf(shield_t, 1.5)
	chorus_t = 10.0
	for e in living():
		var d: Vector2 = e.position - lantern_pos
		if d.length() <= 290.0:
			e.stun_t = 1.0
			if e.kind != "boss": e.knock = d.normalized() * 240.0
	lantern_hp = mini(lantern_max, lantern_hp + int(lantern_max * 0.3))
	vfx_add("dome_gold", lantern_pos, Vector2(290.0, 0), 1.4)
	Fx.popup_text(self, player_pos + Vector2(0, -60), L("GRAND CHORUS!"), Color(1.0, 0.9, 0.5))
	sfx("note", 2.0, 1.2)
	sfx("rise", -2.0, 1.0)

func fx_burst(pos: Vector2, col: Color, n: int, r0: float, r1: float, rot := 0.0) -> void:
	# radial light spokes + sparks; grows lavish with level (fx power) and promotion
	var p := fx_power()
	var big := lerpf(1.0, 1.8, p) * (1.5 if rank >= 2 else 1.0)
	var k := n + int(p * n * 1.5)
	var layers := 1 + (1 if p > 0.4 else 0) + (1 if p > 0.8 or rank >= 2 else 0)
	for ly in layers:
		for bi in k:
			if beams.size() > 90: break
			var an := rot + bi * TAU / float(k) + ly * 0.2
			var rr := r1 * big * (1.0 - 0.25 * ly)
			beams.append({"a": pos + Vector2.from_angle(an) * r0, "b": pos + Vector2.from_angle(an) * rr, "t": 0.0, "life": 0.28 + 0.1 * randf() + 0.05 * ly})
	for si in 3 + int(p * 6.0) + (4 if rank >= 2 else 0):
		Fx.sparks(self, pos, Vector2.from_angle(rot + si * 2.1), true, col if si % 2 == 0 else col.lightened(0.5))
	if p > 0.5:
		add_ring(pos, col.lightened(0.3), r1 * big * 0.8, 0.55)
	if p > 0.85 or rank >= 2:
		add_ring(pos, Color(1.0, 0.9, 0.5), r1 * big * 1.1, 0.7)
		shake = maxf(shake, 10.0 + 10.0 * p)

func knight_q() -> void:
	if cds[0] > 0.0: return
	cds[0] = 5.0 * cdm()
	var f := facing.normalized()
	vfx_add("crescent", player_pos, f, 0.5)
	var hit := false
	for e in living():
		var d: Vector2 = e.position - player_pos
		if d.length() <= 175.0 and (d.length() < 30.0 or d.normalized().dot(f) > 0.0):
			hit = true
			var kmul := 1.8 if gim >= 100.0 else 1.0
			hit_enemy(e, int((120 + atk_bonus * 3) * kmul), d.normalized(), 900.0, Color(1.0, 0.5, 0.3))
			gim_add(3.0)
	shake = maxf(shake, 18.0)
	sfx("crasher", 5.0)
	Fx.popup_text(self, player_pos, "CRASHER!", Color(1.0, 0.5, 0.3))
	if gim >= 100.0:
		gim -= 50.0
		add_ring(player_pos, Color(1.0, 0.3, 0.2), 200.0, 0.5)
	if vc("k_flame"): add_zone(player_pos + f * 100.0, 130.0, 3.0, int((30 + atk_bonus) * 1.5), Color(1.0, 0.5, 0.15))
	player_pos += f * 20.0
	if hit and is_inside_tree(): Fx.hitstop(get_tree(), 0.12)

func knight_e() -> void:
	if cds[1] > 0.0: return
	cds[1] = 10.0 * cdm()
	for e in living():
		var d: Vector2 = e.position - player_pos
		if d.length() <= 290.0:
			e.stun_t = 1.5
			if e.kind != "boss": e.knock = d.normalized() * (-245.0 if vc("k_pull") else 245.0)
			gim_add(4.0)
	vfx_add("warcry", player_pos, facing.normalized(), 0.8)
	shake = maxf(shake, 14.0)
	sfx("warcry", 3.0)
	Fx.popup_text(self, player_pos, "WAR CRY!", Color(1.0, 0.6, 0.2))

func knight_r() -> void:
	if cds[2] > 0.0: return
	cds[2] = 15.0 * cdm()
	shield_t = 6.0
	gim_add(20.0)
	vfx_add("dome_blue", lantern_pos, Vector2(170.0, 0), 1.6)
	shake = maxf(shake, 8.0)
	sfx("rise", 0.0, 0.8)
	Fx.popup_text(self, lantern_pos, "IRON WALL", Color(0.6, 0.85, 1.0))

func ranger_q() -> void:
	if cds[0] > 0.0: return
	var tgt = null
	for e in living():
		if tgt == null or (e.marked and not tgt.marked) or (e.marked == tgt.marked and e.max_hp > tgt.max_hp): tgt = e
	if tgt == null: return
	cds[0] = 6.0 * cdm()
	beams.append({"a": player_pos, "b": tgt.position, "t": 0.0, "life": 0.4})
	var was_marked: bool = tgt.marked
	var adm := (150 + atk_bonus * 3) * (3 if was_marked else 1)
	var execute: bool = was_marked and tgt.hp <= tgt.max_hp * 0.4 and tgt.kind != "boss"
	if execute: adm = tgt.hp + 999
	mark_enemy(tgt)
	vfx_add("x_slash", tgt.position, (tgt.position - player_pos).normalized(), 0.55)
	hit_enemy(tgt, adm, (tgt.position - player_pos).normalized(), 500.0, Color(1.0, 1.0, 1.0))
	if execute:
		Fx.popup_text(self, tgt.position, L("EXECUTED!"), Color(0.9, 0.5, 1.0))
		if vc("r_reset"): cds[0] = 0.0
	player_hp = mini(player_hp, maxi(1, int(player_max * 0.3)))
	calm_t = 0.0
	sfx("assassin", 5.0)
	for gi in 5: ghosts.append({"pos": player_pos.lerp(tgt.position, gi / 5.0), "t": 0.0, "life": 0.4})
	Fx.popup_text(self, tgt.position, "ASSASSINATE!" if not was_marked else "MARK STRIKE!", Color(0.8, 0.4, 1.0))
	shake = maxf(shake, 12.0)
	if is_inside_tree(): Fx.hitstop(get_tree(), 0.1)

func ranger_e() -> void:
	if cds[1] > 0.0: return
	cds[1] = 8.0 * cdm()
	for i in 9:
		var ang := facing.angle() + (i - 4) * 0.12
		bolts.append({"pos": player_pos + Vector2.from_angle(ang) * 20.0, "dir": Vector2.from_angle(ang), "dmg": 12 + atk_bonus, "kind": "arrow", "life": 0.8})
	vfx_add("volley", player_pos, facing.normalized(), 0.5)
	var mk := 0
	var near: Array = living()
	near.sort_custom(func(a, c): return a.position.distance_to(player_pos) < c.position.distance_to(player_pos))
	for e in near:
		if mk >= 4: break
		if (e.position - player_pos).normalized().dot(facing.normalized()) > 0.5 and e.position.distance_to(player_pos) < 600.0:
			mark_enemy(e)
			mk += 1
	sfx("stab", 0.0, 1.3)
	sfx("stab", -2.0, 1.0)

func ranger_r() -> void:
	if cds[2] > 0.0: return
	cds[2] = 5.0 * cdm()
	var f := facing.normalized()
	var start := player_pos
	player_pos = (player_pos + f * 230.0).clamp(Vector2(80, 90), WORLD - Vector2(80, 80))
	for i in 5:
		ghosts.append({"pos": start.lerp(player_pos, i / 5.0), "t": 0.0, "life": 0.35})
	vfx_add("vanish", start, f, 0.6)
	vfx_add("vanish", player_pos, f, 0.6)
	move_buff_t = 2.0
	stealth_t = 3.0
	if vc("r_smoke"): rapid_t = 4.0
	sfx("vanish", 2.0)

func cleric_song() -> void:
	if cds[0] > 0.0: return
	cds[0] = 3.0 * cdm()
	song = 1 - song
	refresh_power()
	shield_t = maxf(shield_t, 1.0)
	var big := vc("c_wave")
	adv_aoe(player_pos, 330.0 if big else 220.0, int(adv_base() * (1.5 if big else 0.5)), Color(1.0, 0.9, 0.5), 0.4)
	vfx_add("radiance", player_pos, facing, 0.7)
	add_ring(player_pos, Color(1.0, 0.9, 0.5) if song == 0 else Color(0.5, 0.8, 1.0), 200.0, 0.5)
	Fx.popup_text(self, player_pos + Vector2(0, -60), L("ATTACK SONG") if song == 0 else L("GUARD SONG"), Color(1.0, 0.9, 0.5) if song == 0 else Color(0.5, 0.8, 1.0))
	sfx("note", 0.0, 1.5)

func cleric_q() -> void:
	if cds[1] > 0.0: return
	cds[1] = 12.0 * cdm()
	if vc("c_heal"): player_hp = mini(player_max, player_hp + int(player_max * 0.2))
	prayer_t = 4.0
	prayer_tick = 0.0
	vfx_add("prayer", lantern_pos, Vector2.UP, 1.2)
	sfx("note", 0.0, 1.0)
	Fx.popup_text(self, lantern_pos, "PRAYER", Color(1.0, 0.95, 0.6))

func update_prayer(delta: float) -> void:
	if prayer_t <= 0.0: return
	prayer_t = maxf(0.0, prayer_t - delta)
	prayer_tick -= delta
	if prayer_tick <= 0.0:
		prayer_tick = 0.5
		var h := maxi(1, int(lantern_max * 0.15 / 8.0) * (2 if song == 1 else 1))
		lantern_hp = mini(lantern_max, lantern_hp + h)
		Fx.popup_text(self, lantern_pos + Vector2(randf_range(-20, 20), -10), "+%d" % h, Color(0.5, 1.0, 0.6))
		sfx("note", -8.0, randf_range(1.4, 1.8))

func cleric_r() -> void:
	if cds[2] > 0.0: return
	cds[2] = 10.0 * cdm()
	var cf := facing.normalized()
	var blen := 700.0 if song == 0 else 360.0
	adv_line(blen, 70.0, int(adv_base() * 0.8), Color(1.0, 1.0, 0.8))
	vfx_add("radiance", player_pos, facing, 0.6)
	meteor_flash = 0.1
	sfx("note", 2.0, 2.0)
	sfx("boom", -2.0, 1.3)
	shake = maxf(shake, 10.0)

func wizard_e() -> void:
	if cds[2] > 0.0: return
	cds[2] = 9.0 * cdm()
	for e in living():
		var d: Vector2 = e.position - player_pos
		if d.length() <= 265.0:
			e.stun_t = 2.0
			e.frozen = true
			hit_enemy(e, 15 + mag_bonus * 2, d.normalized(), 100.0, Color(0.6, 0.9, 1.0))
	vfx_add("frost", player_pos, facing, 0.9)
	sfx("crack", 3.0, 1.8)
	sfx("rise", -4.0, 1.4)
	shake = maxf(shake, 10.0)

func wizard_r() -> void:
	if cds[3] > 0.0: return
	var cur = null
	for e in living():
		if cur == null or e.position.distance_to(player_pos) < cur.position.distance_to(player_pos): cur = e
	if cur == null: return
	cds[3] = 6.0 * cdm()
	var visited: Array = []
	var pts: Array = [player_pos + Vector2(0, -20)]
	for hop in 6:
		visited.append(cur)
		pts.append(cur.position)
		vfx_add("sigil", cur.position, Vector2.UP, 0.6)
		hit_enemy(cur, 35 + mag_bonus * 2, (cur.position - player_pos).normalized(), 200.0, Color(0.8, 0.9, 1.0))
		var nxt = null
		for e in living():
			if e in visited: continue
			if e.position.distance_to(cur.position) < 240.0 and (nxt == null or e.position.distance_to(cur.position) < nxt.position.distance_to(cur.position)): nxt = e
		if nxt == null: break
		cur = nxt
	lightning.append({"pts": pts, "t": 0.0, "life": 0.35})
	sfx("crack", 4.0, 1.8)
	sfx("hit", 0.0, 1.5)
	shake = maxf(shake, 10.0)

var card_mode := 4
var card_mode_btn: Button

var prio: Array = ["atk", "mag", "str", "dex", "con", "int", "wis", "cd", "castle", "speed", "drop", "restore"]
var prio_box: VBoxContainer
var prio_hide_btn: Button
var prio_hidden := false

func cycle_card_mode() -> void:
	card_mode = (card_mode + 1) % 5
	if card_mode_btn != null: card_mode_btn.text = L("Auto Reward Select: ") + L(["Off", "#1", "#2", "Random", "Priority"][card_mode])
	build_prio()

func card_name(id: String) -> String:
	for c in CARDS:
		if c.id == id: return L(str(c.name))
	return id

func prio_pick(slot: int, id: String) -> void:
	var j := prio.find(id)
	if j < 0 or j == slot: return
	var t = prio[slot]
	prio[slot] = prio[j]
	prio[j] = t
	build_prio()

func build_prio() -> void:
	if prio_box == null: return
	for ch in prio_box.get_children(): ch.queue_free()
	prio_box.visible = card_mode == 4 and not prio_hidden
	if prio_hide_btn != null:
		prio_hide_btn.visible = card_mode == 4
		prio_hide_btn.text = L("Show list") if prio_hidden else L("Hide list")
	if card_mode != 4 or prio_hidden: return
	var ids: Array = prio.duplicate()
	ids.sort()
	var hl := Label.new()
	hl.text = L("Priority 1-5 (pick)")
	hl.add_theme_font_size_override("font_size", 11)
	prio_box.add_child(hl)
	for i in 5:
		var ob := OptionButton.new()
		ob.focus_mode = Control.FOCUS_NONE
		ob.custom_minimum_size = Vector2(160, 22)
		ob.add_theme_font_size_override("font_size", 12)
		for k in ids.size(): ob.add_item("%d. %s" % [i + 1, card_name(ids[k])], k)
		ob.select(ids.find(prio[i]))
		ob.item_selected.connect(func(idx: int): prio_pick(i, ids[idx]))
		prio_box.add_child(ob)

const CARD_COL := {"str": "#55e055", "dex": "#ffd84a", "con": "#ff9a3c", "int": "#c58cff", "wis": "#5aa8ff",
	"atk": "#ffb08a", "mag": "#9aa0ff", "castle": "#c9b79a", "speed": "#7ff0e0", "cd": "#f0f08a", "drop": "#ffc85a", "restore": "#8affb0",
	"m_fire": "#ff8a3c", "m_water": "#4cc4ff", "m_wind": "#8affd0", "m_earth": "#c8a060"}

func roll_chest() -> int:
	var r := randf()
	var t := 3 if r < 0.02 else (2 if r < 0.12 else (1 if r < 0.40 else 0))
	if wave > 0 and wave % 10 == 0: t = maxi(t, 2)  # act boss chest: hero tier or better
	return t

func reroll_cards() -> void:
	if not card_box.visible or reroll_left <= 0: return
	reroll_left -= 1
	show_cards(true)

func show_cards(again := false) -> void:
	choosing = true
	var act := int((maxi(wave, 1) - 1) / 10)
	if act != reroll_act:
		reroll_act = act
		reroll_left = 3
	chest_tier = roll_chest()
	for ch in card_row.get_children(): ch.queue_free()
	var pool: Array = CARDS.duplicate()
	pool.append(CARDS[7 + ["str", "dex", "con", "int", "wis"].find(MAIN_STAT[job])])
	pool.shuffle()
	cur_cards.clear()
	var vpool: Array = []
	for v in Data.VARIANTS[job]:
		var vn: int = int(vcards.get(v.id, 0))
		if vn == 0 or (v.id == "w_cap" and vn < 3): vpool.append(v)
	vpool.shuffle()
	for v in vpool.slice(0, 2):
		cur_cards.append({"id": v.id, "val": 0, "name": "◆ " + L(v.name), "text": L(v.desc), "rec": false, "variant": true})
	var seen: Array = []
	for c in pool:
		if seen.has(c.id): continue
		seen.append(c.id)
		if c.id == "mag" and not (job == "wizard" or job == "cleric"): continue
		if c.id == "atk" and (job == "wizard" or job == "cleric"): continue
		if cur_cards.size() >= 3: break
		var val := int(round(float(randi_range(c.lo, c.hi)) * float(CHEST_MULT[chest_tier]))) if c.hi > 0 else 0
		var ctext: String = (L(c.desc) % val) if c.hi > 0 else L(c.desc)
		var cname: String = L(c.name)
		if STAT_INFO.has(c.id):
			var si: Array = STAT_INFO[c.id]
			var is_main: bool = MAIN_STAT[job] == c.id
			ctext = L("%s +%d") % [cname.split(" ")[0], val] + "\n" + L(si[1] if is_main else si[2]) + "\n" + L("Main stat of: %s") % L(JOBS[si[0]].name)
			if is_main: cname = "★ " + cname + " " + L("(Recommended)")
		cur_cards.append({"id": c.id, "val": val, "name": cname, "text": ctext, "rec": STAT_INFO.has(c.id) and MAIN_STAT[job] == c.id})
	cur_cards.shuffle()
	var num_idx: Array = []
	for ci in cur_cards.size(): num_idx.append(ci)
	if card_mode > 0 and not num_idx.is_empty():
		var ai: int = num_idx[randi() % num_idx.size()] if card_mode == 3 else int(num_idx[mini(card_mode - 1, num_idx.size() - 1)])
		if card_mode == 4:
			var bp := 999
			for ci in num_idx:
				var pi: int = prio.find(cur_cards[ci].id)
				if pi < 0: pi = 500
				if cur_cards[ci].get("variant", false): pi = -1
				if pi < bp:
					bp = pi
					ai = ci
		var pk: Dictionary = cur_cards[ai]
		Fx.popup_text(self, player_pos + Vector2(0, -70), "%s: %s" % [pk.name, pk.text], Color(0.7, 0.9, 1.0))
		apply_card(pk.id, pk.val)
		return
	for i in cur_cards.size():
		var cc: Dictionary = cur_cards[i]
		var b := Button.new()
		b.text = ""
		b.custom_minimum_size = Vector2(250, 170)
		b.add_theme_font_size_override("font_size", 22)
		b.pressed.connect(pick_card.bind(i))
		var rtl := RichTextLabel.new()
		rtl.bbcode_enabled = true
		rtl.fit_content = false
		rtl.scroll_active = false
		rtl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		rtl.set_anchors_preset(Control.PRESET_FULL_RECT)
		rtl.offset_left = 8
		rtl.offset_right = -8
		rtl.add_theme_font_size_override("normal_font_size", 22)
		rtl.add_theme_color_override("default_color", Color.WHITE)
		var rec_txt: String = L("(Recommended)")
		var title: String = str(cc.name).replace("[", "(").replace("]", ")")
		if cc.get("rec", false): title = title.replace(rec_txt, "[color=#ff3030]" + rec_txt + "[/color]")
		var body: String = str(cc.text).replace("[", "(").replace("]", ")")
		var ccol: String = "#ffb050" if cc.get("variant", false) else CARD_COL.get(cc.id, "#ffffff")
		rtl.text = "[center][color=%s][%s]  %s\n\n%s[/color][/center]" % [ccol, ["Q", "W", "E"][i], title, body]
		rtl.text = rtl.text.replace("[Q]", "(Q)").replace("[W]", "(W)").replace("[E]", "(E)")
		b.add_child(rtl)
		card_row.add_child(b)
	card_t = 5.0
	card_box.visible = true
	card_row.pivot_offset = card_row.size*0.5
	card_row.scale = Vector2.ONE*0.93
	if chest_tween != null: chest_tween.kill()
	chest_tween = card_row.create_tween()
	chest_tween.set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT).tween_property(card_row,"scale",Vector2.ONE,0.22)
	card_title.text = L("Fate Lantern Chest") + " - " + L(CHEST_NAMES[chest_tier])
	card_title.add_theme_color_override("font_color", CHEST_COL[chest_tier])
	reroll_btn.text = L("Reopen") + " (R) %d" % reroll_left
	reroll_btn.disabled = reroll_left <= 0
	if not again or chest_tier >= 1:
		flash_t = 0.12 + 0.05 * chest_tier
		add_ring(player_pos, CHEST_COL[chest_tier], 120.0 + 60.0 * chest_tier, 0.5)
		sfx("chime", 0.0, 0.9 + 0.15 * chest_tier)

func best_card_idx() -> int:
	# no manual pick in time: choose what suits the class (main stat, then its attack type)
	var want: Array = [MAIN_STAT[job]]
	if wave >= 10:
		var els: Array = ["fire", "water", "wind", "earth"]
		els.erase(Fx.hero_elem)
		els.sort_custom(func(a, b): return int(Fx.mastery[a]) < int(Fx.mastery[b]))
		for el in els: want.append("m_" + el)
	want.append_array(["mag" if job in ["wizard", "cleric"] else "atk", "atk", "mag", "cd"])
	for w in want:
		for ci in cur_cards.size():
			if cur_cards[ci].id == w: return ci
	return 0

func pick_card(i: int) -> void:
	if i >= cur_cards.size() or not card_box.visible: return
	apply_card(cur_cards[i].id, cur_cards[i].val)

func vcards_has_def(id: String) -> bool:
	for v in Data.VARIANTS[job]:
		if v.id == id: return true
	return false

func apply_card(id: String, val := 3) -> void:
	match id:
		"atk", "mag":
			card_pow_n += 1
			refresh_power()
		"str", "dex", "con", "int", "wis":
			stats[id] += val
			refresh_power()
		"castle":
			var old := lantern_max
			castle_mult += val / 100.0
			lantern_max = castle_max(maxi(wave, 1))
			lantern_hp += lantern_max - old
		"speed": speed_mult *= 1.0 + val / 100.0
		"cd": cd_mult = maxf(0.3, cd_mult * (1.0 - val / 100.0))
		"drop": drop_rate = minf(0.8, drop_rate + val / 100.0)
		"restore": lantern_hp = lantern_max
		"m_fire", "m_water", "m_wind", "m_earth":
			var mel: String = id.substr(2)
			Fx.mastery[mel] = int(Fx.mastery[mel]) + val
	if vcards_has_def(id):
		vcards[id] = int(vcards.get(id, 0)) + 1
		Fx.popup_text(self, player_pos + Vector2(0, -80), L("Skill changed!"), Color(1.0, 0.7, 0.3))
		add_ring(player_pos, Color(1.0, 0.7, 0.3), 150.0, 0.5)
	choosing = false
	card_box.visible = false
	if phase == "day" and wave > 0: save_game()
	sfx("note", 0.0, 1.5)

func skill_single() -> void:
	if cds[0] > 0.0 or enemies.is_empty(): return
	var cands: Array = []
	for e in enemies:
		if not e.dead: cands.append(e)
	if cands.is_empty(): return
	cands.sort_custom(func(a, b): return a.position.distance_to(player_pos) < b.position.distance_to(player_pos))
	cds[0] = 4.0 * cdm()
	q_targets = cands.slice(0, 5 if combo >= 30 else 3)
	q_i = 0
	q_timer = 0.0
	update_q(0.0)

func update_q(delta: float) -> void:
	if q_i >= q_targets.size(): return
	q_timer -= delta
	if q_timer > 0.0: return
	var best = q_targets[q_i]
	q_i += 1
	q_timer = 0.13
	if not is_instance_valid(best) or best.dead:
		update_q(0.0)
		return
	var dir: Vector2 = (best.position - player_pos).normalized()
	kick_from = player_pos
	player_pos = best.position - dir * 30.0
	kick_to = best.position
	kick_t = 0.3
	if absf(dir.x) > 0.1: face_x = signf(dir.x)
	sfx("whoosh", 0.0, 1.4 + 0.1 * q_i)
	sfx("crack", 5.0, 1.0 + 0.12 * q_i)
	sfx("hit", 2.0, 0.9 + 0.1 * q_i)
	vfx_add("fist_hit", best.position, dir, 0.45)
	var kd := int((130 + atk_bonus * 3) * (1.0 + float(combo) / 30.0))
	var last: bool = q_i >= q_targets.size()
	if last: kd *= 2
	combo_add(1)
	best.take_hit(kd, dir, 700.0)
	Fx.damage_number(self, best.position, kd, true)
	if last and vc("m_blast"): adv_aoe(best.position, 140.0, int(kd * 0.8), Color(1.0, 0.6, 0.2), 0.4)
	Fx.sparks(self, best.position, dir, true)
	shake = maxf(shake, 14.0)
	if is_inside_tree(): Fx.hitstop(get_tree(), 0.06)

func skill_thunder() -> void:
	if cds[1] > 0.0 or thunder_t > 0.0: return
	cds[1] = 6.0 * cdm()
	thunder_n = 5 if combo >= 50 else 3
	thunder_t = 0.8 + 0.2 * (thunder_n - 3)
	thunder_stage = 0
	thunder_dir = facing.normalized()
	sfx("whoosh", 0.0, 0.7)

func update_thunder(delta: float) -> void:
	if thunder_t <= 0.0:
		for s in shocks.duplicate():
			s.t += delta
			if s.t > 1.5: shocks.erase(s)
		return
	thunder_t = maxf(0.0, thunder_t - delta)
	var el := 0.8 + 0.2 * (thunder_n - 3) - thunder_t
	while thunder_stage < thunder_n and el >= 0.12 + 0.2 * thunder_stage:
		var i := thunder_stage
		thunder_stage += 1
		var center := player_pos + thunder_dir * (100.0 + 100.0 * i)
		shocks.append({"pos": center, "dir": thunder_dir, "t": 0.0, "seed": randf() * 10.0})
		var centers: Array = [center]
		if vc("m_wide"):
			var pp := thunder_dir.orthogonal()
			for sd in [-1.0, 1.0]:
				var c2: Vector2 = center + pp * 120.0 * sd
				centers.append(c2)
				shocks.append({"pos": c2, "dir": thunder_dir, "t": 0.0, "seed": randf() * 10.0})
		var hit_any := false
		for e in enemies.duplicate():
			if e.dead: continue
			var near := false
			for cc in centers:
				if e.position.distance_to(cc) <= 90.0: near = true
			if near:
				hit_any = true
				combo_add(1)
				var dmg := int((30 + atk_bonus * 2) * (1.0 + float(combo) / 50.0))
				e.take_hit(dmg, thunder_dir, 700.0)
				Fx.damage_number(self, e.position, dmg, true)
				Fx.sparks(self, e.position, Vector2.UP, true, Color(0.4, 0.8, 1.0))
		Fx.sparks(self, center, Vector2.UP, true, Color(0.5, 0.85, 1.0))
		shake = maxf(shake, 12.0 + 3.0 * i)
		sfx("crack", 3.0, 1.0 + 0.15 * i)
		sfx("rise", -2.0, 1.0 + 0.1 * i)
		if is_inside_tree() and hit_any: Fx.hitstop(get_tree(), 0.05)
	for s in shocks.duplicate():
		s.t += delta
		if s.t > 1.5: shocks.erase(s)

func skill_curse() -> void:
	if cds[1] > 0.0: return
	cds[1] = 3.0 * cdm()
	curse_wave = 0.7
	vfx_add("curse_rune", player_pos, facing, 1.0, true)
	sfx("curse", 2.0)
	shake = maxf(shake, 8.0)
	for e in enemies:
		if not e.dead:
			e.curse_t = 15.0 if vc("w_long") else 8.0
			e.curse_fx = 0.8
			pass

func skill_meteor() -> void:
	if cds[0] > 0.0 or not meteors.is_empty(): return
	cds[0] = 15.0 * cdm()
	sfx("whistle", 0.0)
	var i := 0
	var mpool: Array = living()
	mpool.sort_custom(func(a, c): return (a.curse_t > 0.0 and c.curse_t <= 0.0) or ((a.curse_t > 0.0) == (c.curse_t > 0.0) and a.position.distance_to(player_pos) < c.position.distance_to(player_pos)))
	for e in mpool:
		if i >= meteor_cap(): break
		meteors.append({"e": e, "t": -0.04 * i, "pos": e.position})
		i += 1

func update_meteors(delta: float) -> void:
	for m in meteors.duplicate():
		m.t += delta
		if is_instance_valid(m.e) and not m.e.dead: m.pos = m.e.position
		if m.t >= 0.75:
			meteors.erase(m)
			meteor_land(m)
	for b in booms.duplicate():
		b.t += delta
		if b.t > 1.6: booms.erase(b)

func meteor_land(m: Dictionary) -> void:
	booms.append({"pos": m.pos, "t": 0.0, "seed": randf() * 10.0})
	if boom_cd <= 0.0:
		boom_cd = 0.08
		sfx("boom", 3.0, randf_range(0.9, 1.1))
	var e = m.e
	if m.get("mini", false) and is_instance_valid(e) and not e.dead:
		e.take_hit(int(adv_base() * 0.8), Vector2.DOWN, 300.0)
		Fx.damage_number(self, m.pos, int(adv_base() * 0.8), true)
		Fx.sparks(self, m.pos, Vector2.UP, true)
		return
	if is_instance_valid(e) and not e.dead:
		var mdmg: int
		if e.curse_t > 0.0:
			mdmg = 999 + mag_bonus
		else:
			mdmg = mini(int(e.max_hp * lerpf(0.12, 0.5, clampf(meteor_pow() * 1.2, 0.0, 1.0))) + 1 + mag_bonus, e.max_hp - 1) + e.cur_ac()
		e.take_hit(mdmg, (e.position - m.pos + Vector2(0.1, 0)).normalized(), 450.0)
		Fx.damage_number(self, m.pos + Vector2(randf_range(-20, 20), randf_range(-10, 10)), randi_range(105000, 109999) + mag_bonus if e.curse_t > 0.0 else mdmg - e.cur_ac(), true)
	Fx.sparks(self, m.pos, Vector2.UP, true)
	if vc("w_fire"): add_zone(m.pos, 90.0, 3.0, int(40 + mag_bonus * 2), Color(1.0, 0.45, 0.1))
	shake = maxf(shake, 22.0)
	meteor_flash = 0.15
	if is_inside_tree() and meteors.is_empty(): Fx.hitstop(get_tree(), 0.12)

func end_game(win: bool) -> void:
	ck_save()
	if not win and wave > 1 and not over:
		var back := wave - 1
		Fx.popup_text(self, player_pos + Vector2(0, -90), L("Wave failed! Back to wave %d") % back, Color(1.0, 0.5, 0.4))
		show_tip(L("Wave failed! Back to wave %d") % back)
		retry_wave.call_deferred(1)
		return
	Fx.halt = true
	over = true
	over_box.visible = true
	over_label.text = L(L("The lantern went out at wave %d") % wave)
	hud.text = L("")

func _draw_preview() -> void:
	var cs: float = [0.55, 0.7, 0.85, 1.0, 1.2, 1.45, 1.5, 1.55, 1.6, 1.7][keep_stage]
	var oct := PackedVector2Array()
	for oi in 8:
		oct.append(Vector2.from_angle(oi * TAU / 8.0 + TAU / 16.0) * 118 * cs)
	draw_colored_polygon(oct, Color(0.28, 0.28, 0.33))
	var oct2 := PackedVector2Array()
	for oi in 8:
		oct2.append(Vector2.from_angle(oi * TAU / 8.0 + TAU / 16.0) * 96 * cs)
	draw_colored_polygon(oct2, Color(0.42, 0.42, 0.48))
	draw_castle_stage()
	draw_building(keep_stage, 1.0)
	draw_keep_extras(cs, 1.0)

func make_keep_preview(st: int, parent: Control, tot := 0) -> void:
	var svc := SubViewportContainer.new()
	svc.custom_minimum_size = Vector2(250, 240)
	svc.stretch = true
	var sv := SubViewport.new()
	sv.size = Vector2i(250, 240)
	sv.transparent_bg = true
	svc.add_child(sv)
	var n: Node2D = get_script().new()
	n.preview = true
	n.keep_stage = st
	n.keep_tot = tot
	n.keep_enh = tot
	n.lantern_pos = Vector2.ZERO
	n.position = Vector2(125, 150)
	var sc := 0.42 if st >= 4 else (0.55 if st >= 2 else 0.8)
	n.scale = Vector2(sc, sc)
	sv.add_child(n)
	parent.add_child(svc)

func _draw() -> void:
	if preview:
		_draw_preview()
		return
	var night := phase == "night"
	var dim := 0.90 if night else 1.0
	var vr := Rect2(Vector2.ZERO,WORLD)
	var th: Dictionary = THEMES[theme_idx()]
	var stone: Color = [Color.WHITE, Color("ebfff0"),Color("ffefd2"),Color("e8f5ff"),Color("ffdfce")][theme_idx()]
	draw_texture_rect(Fx.tex("sun_court"),vr,false,stone * (Color("f1f3ff") if night else Color.WHITE))
	# drifting motes (embers / spores / snow / dust by zone)
	var mt := Time.get_ticks_msec() * 0.001
	for mi in 46:
		var mh := float((mi * 7919) % 1000) / 1000.0
		var mh2 := float((mi * 104729) % 997) / 997.0
		var mp := Vector2(fposmod(mh * WORLD.x + mt * (8.0 + 14.0 * mh2) * (1.0 if theme_idx() != 4 else 0.4), WORLD.x), fposmod(mh2 * WORLD.y - mt * (5.0 + 10.0 * mh) * (-1.0 if theme_idx() == 3 else (1.0 if theme_idx() == 4 else 0.3)), WORLD.y)) + vr.position
		var mc: Color = Color(th.part.r, th.part.g, th.part.b, (0.18 + 0.25 * mh2) * (1.0 if night else 0.7))
		draw_circle(mp, 1.6 + 2.2 * mh, mc)
		draw_circle(mp, 4.0 + 3.0 * mh, Color(mc.r, mc.g, mc.b, mc.a * 0.18))
	var carp := Color.WHITE
	var gold := Color.WHITE
	# rune circle on the plaza
	var glow := 0.35 + 0.15 * sin(Time.get_ticks_msec() * 0.003)
	draw_arc(lantern_pos, 300, 0, TAU, 72, Color(0.5, 0.7, 1.0, glow * (1.6 if night else 0.8)), 4)
	# barrier dome: light-blue translucent, stronger/brighter with the keep stage
	var bst := keep_stage
	var bratio := clampf(float(barrier_hp) / float(maxi(barrier_max, 1)), 0.0, 1.0)
	var tnow := Time.get_ticks_msec() * 0.001
	if barrier_hp > 0:
		var fa: float = [0.04, 0.06, 0.08, 0.10, 0.13, 0.17, 0.19, 0.21, 0.23, 0.26][bst] * (0.5 + 0.5 * bratio) + barrier_flash * 0.5
		var bt := keep_tint()
		draw_circle(lantern_pos, BARRIER_R, Color(bt.r, bt.g, bt.b, fa))
		draw_circle(lantern_pos, BARRIER_R * 0.7, Color(0.7, 0.9, 1.0, fa * 0.6))
		var rw: float = [2.0, 2.5, 3.5, 4.5, 6.0, 8.0, 9.0, 10.0, 11.0, 12.0][bst]
		draw_arc(lantern_pos, BARRIER_R, 0, TAU, 96, Color(0.7, 0.92, 1.0, 0.45 + 0.35 * bratio + barrier_flash), rw)
		draw_arc(lantern_pos, BARRIER_R - rw * 1.5, 0, TAU, 96, Color(1, 1, 1, 0.15 + barrier_flash), 1.5)
		if bst >= 2:
			for hi in 12:
				var ha := hi * TAU / 12.0 + tnow * 0.05
				draw_line(lantern_pos + Vector2.from_angle(ha) * BARRIER_R * 0.55, lantern_pos + Vector2.from_angle(ha) * BARRIER_R, Color(0.8, 0.95, 1.0, 0.12), 1.5)
		if bst >= 3:
			draw_arc(lantern_pos, BARRIER_R * 0.8, 0, TAU, 72, Color(0.8, 0.95, 1.0, 0.14), 2)
		if bst >= 4:
			var sw := fmod(tnow * 0.6, 1.0)
			draw_arc(lantern_pos, BARRIER_R * (0.3 + 0.7 * sw), 0, TAU, 72, Color(1, 1, 1, 0.25 * (1.0 - sw)), 3)
		if bratio < 0.35:
			for ci in 5:
				var ca := ci * 1.3 + 0.4
				draw_line(lantern_pos + Vector2.from_angle(ca) * BARRIER_R, lantern_pos + Vector2.from_angle(ca + 0.12) * (BARRIER_R - 40.0), Color(1, 1, 1, 0.5), 2)
	else:
		draw_arc(lantern_pos, BARRIER_R, 0, TAU, 48, Color(0.6, 0.7, 0.8, 0.12), 2)
	draw_arc(lantern_pos, 250, 0, TAU, 72, Color(0.5, 0.7, 1.0, glow * 0.6), 2)
	for ri in 8:
		var ra := ri * TAU / 8.0 + 0.2
		draw_line(lantern_pos + Vector2.from_angle(ra) * 250, lantern_pos + Vector2.from_angle(ra) * 300, Color(0.5, 0.7, 1.0, glow), 3)
	court.paint(self)
	# castle: octagon platform, steps, banners, brazier
	var fl2 := 0.8 + 0.2 * sin(Time.get_ticks_msec() * 0.015)
	draw_circle(lantern_pos, 170 * fl2, Color(1, 0.8, 0.3, 0.07 + 0.08 * lantern_hp / lantern_max))
	var cs: float = [0.55, 0.7, 0.85, 1.0, 1.2, 1.45, 1.5, 1.55, 1.6, 1.7][keep_stage]
	var oct := PackedVector2Array()
	var oct2 := PackedVector2Array()
	for oi in 8:
		oct.append(lantern_pos + Vector2.from_angle(oi * TAU / 8.0 + TAU / 16.0) * 118 * cs)
		oct2.append(lantern_pos + Vector2.from_angle(oi * TAU / 8.0 + TAU / 16.0) * 96 * cs)
	var has_kt: bool = Fx.tex("keep_0") != null
	if not has_kt:
		draw_colored_polygon(oct, Color(0.28 * dim, 0.28 * dim, 0.33 * dim))
		draw_colored_polygon(oct2, Color(0.42 * dim, 0.42 * dim, 0.48 * dim))
	draw_building(keep_stage, dim)
	draw_keep_extras(cs, dim)
	for oi in (0 if has_kt else 8):
		draw_line(oct2[oi], oct2[(oi + 1) % 8], Color(0.6 * dim, 0.6 * dim, 0.68 * dim), 3)
	for bpos in ([Vector2(-92, -92), Vector2(92, -92), Vector2(-92, 92), Vector2(92, 92)] if keep_stage >= 3 and not has_kt else []):
		var bp: Vector2 = lantern_pos + bpos * cs
		draw_rect(Rect2(bp.x - 3, bp.y - 34, 6, 46), Color(0.4 * dim, 0.3 * dim, 0.2 * dim))
		draw_colored_polygon(PackedVector2Array([bp + Vector2(3, -32), bp + Vector2(30, -26 + sin(Time.get_ticks_msec() * 0.006 + bp.x) * 3), bp + Vector2(3, -8)]), Color(0.7 * dim, 0.12 * dim, 0.15 * dim))
	draw_rect(Rect2(lantern_pos.x - 31, lantern_pos.y + 118.0 * cs + 8.0, 62, 8), Color.BLACK)
	draw_rect(Rect2(lantern_pos.x - 30, lantern_pos.y + 118.0 * cs + 9.0, 60.0 * clampf(float(lantern_hp) / float(lantern_max), 0.0, 1.0), 6), Color(0.3, 0.9, 0.4))
	if not has_kt:
		draw_rect(Rect2(lantern_pos.x - 16, lantern_pos.y + 44, 32, 12), Color(0.45, 0.45, 0.52))
		draw_rect(Rect2(lantern_pos.x - 12, lantern_pos.y + 38, 24, 8), Color(0.36, 0.36, 0.43))
		draw_circle(lantern_pos + Vector2(0, 30), 18 * fl2, Color(1, 0.55, 0.15))
		draw_circle(lantern_pos + Vector2(0, 27), 11 * fl2, Color(1, 0.8, 0.3))
		draw_circle(lantern_pos + Vector2(0, 25), 6 * fl2, Color(1, 0.97, 0.7))
	# torches around the castle circle + drifting embers
	var tms := Time.get_ticks_msec() * 0.001
	for ti in 10:
		var ta := ti * TAU / 10.0 + 0.2
		var tp := lantern_pos + Vector2.from_angle(ta) * 300.0
		var fl := 1.0 + 0.25 * sin(tms * 9.0 + ti * 1.7)
		draw_rect(Rect2(tp.x - 3, tp.y - 2, 6, 18), Color(0.25, 0.17, 0.1))
		draw_flame(tp, fl, keep_stage, float(ti) * 1.7)
	for ei in 34:
		var ex := fmod(ei * 137.5 + tms * (6.0 + ei % 5), WORLD.x)
		var ey := fmod(WORLD.y - fmod(ei * 91.3 + tms * (14.0 + ei % 7 * 3.0), WORLD.y), WORLD.y)
		if th.down: ey = WORLD.y - ey
		var pc: Color = th.part
		draw_circle(Vector2(ex + sin(tms + ei) * 12.0, ey), 1.5 + (ei % 3) * 0.6, Color(pc.r, pc.g, pc.b, 0.35 + 0.25 * sin(tms * 3.0 + ei)))
	for it in items:
		var ip: Vector2 = it.pos + Vector2(0, sin(Time.get_ticks_msec() * 0.008 + it.pos.x) * 3.0)
		if it.t > 9.0 and int(it.t * 6.0) % 2 == 0: continue
		draw_circle(ip + Vector2(0, 12), 9, Color(0, 0, 0, 0.3))
		match it.kind:
			"coin":
				draw_circle(ip, 7, Color(1.0, 0.8, 0.2))
				draw_arc(ip, 7, 0, TAU, 12, Color(0.7, 0.5, 0.1), 2.0)
			"heal":
				draw_circle(ip, 10, Color(0.9, 0.15, 0.2))
				draw_rect(Rect2(ip.x - 2, ip.y - 7, 4, 14), Color.WHITE)
				draw_rect(Rect2(ip.x - 7, ip.y - 2, 14, 4), Color.WHITE)
			"atk":
				draw_line(ip + Vector2(-7, 7), ip + Vector2(7, -8), Color(1.0, 0.75, 0.3), 5)
				draw_line(ip + Vector2(-8, 1), ip + Vector2(-1, 8), Color(0.6, 0.4, 0.15), 4)
			"mag":
				draw_colored_polygon(PackedVector2Array([ip + Vector2(0, -11), ip + Vector2(8, 0), ip + Vector2(0, 11), ip + Vector2(-8, 0)]), Color(0.4, 0.75, 1.0))
				draw_circle(ip + Vector2(-2, -3), 2, Color.WHITE)
	# cleric in the castle (plays music to attack)
	for cf in coin_fx:
		var u := clampf((cf.t - cf.off) / 0.4, 0.0, 1.0)
		if cf.t < cf.off: continue
		var cpos: Vector2 = cf.from.lerp(player_pos + Vector2(0, -14), 1.0 - (1.0-u)*(1.0-u)) + Vector2(0, -30.0 * sin(u * PI))
		draw_circle(cpos, 7, Color(0.1, 0.07, 0.0))
		draw_circle(cpos, 6, Color(1.0, 0.82, 0.2))
		draw_arc(cpos, 3.5, 0.4, 2.6, 8, Color(1.0, 0.97, 0.7), 1.5)
	Fx.face_vy = 0.0
	Fx.player_draw = false
	Fx.hero_tier = 0
	var cp := cleric_pos()
	if job != "cleric":
		Fx.draw_hero(self, cp, -1.0, "cleric")
		draw_circle(cp + Vector2(-8, 2), 8, Color(0.55, 0.35, 0.15))
		draw_line(cp + Vector2(-8, 2), cp + Vector2(-22, -12), Color(0.45, 0.3, 0.12), 3)
	face_vis = lerpf(face_vis, facing.y, 0.18)
	Fx.face_vy = face_vis
	Fx.player_draw = true
	Fx.hero_tier = mini(3, (1 if level >= 10 else 0) + (1 if level >= 20 else 0) + (1 if rank >= 2 else 0))
	for n in notes:
		var np: Vector2 = n.pos
		draw_circle(np, 7, Color(0.5, 0.9, 1.0))
		draw_line(np + Vector2(6, 0), np + Vector2(6, -16), Color(0.5, 0.9, 1.0), 3)
		draw_line(np + Vector2(6, -16), np + Vector2(13, -12), Color(0.5, 0.9, 1.0), 3)
	# kick afterimages + flying kick
	if kick_t > 0.0:
		draw_line(kick_from, kick_to, Color(1, 1, 1, 0.55 * kick_t / 0.3), 22)
		for i in 5:
			var gp := kick_from.lerp(kick_to, i / 5.0)
			Fx.draw_hero(self, gp, face_x, job, false, "kick", 0.5 * (i / 5.0) * kick_t / 0.3)
		for j in 8:
			var ang := j * TAU / 8.0
			draw_line(kick_to + Vector2.from_angle(ang) * 14, kick_to + Vector2.from_angle(ang) * (46 + 40 * (1.0 - kick_t / 0.3)), Color(1, 0.95, 0.6, kick_t / 0.3), 4)
	if curse_wave > 0.0:
		var k := 1.0 - curse_wave / 0.7
		draw_arc(player_pos, 40 + 1100 * k, 0, TAU, 48, Color(0.9, 0.1, 0.1, 1.0 - k), 14)
		draw_arc(player_pos, 20 + 1000 * k, 0, TAU, 48, Color(0.5, 0.0, 0.05, 0.6 * (1.0 - k)), 30)
	var jump_y := 0.0
	if thunder_t > 0.0:
		jump_y = 6.0 if thunder_t > 0.55 else 0.0
	var palpha := 0.3 if stealth_t > 0.0 else 1.0
	if buff_t > 0.0: draw_circle(player_pos, 34 + 4 * sin(Time.get_ticks_msec() * 0.02), Color(1.0, 0.6, 0.2, 0.25))
	draw_boss_magic()
	for g in ghosts:
		Fx.draw_hero(self, g.pos, face_x, job, false, "", 0.5 * (1.0 - g.t / g.life))
	for cl in clones:
		Fx.draw_hero(self, cl.pos, face_x, job, false, "", 0.55 * minf(1.0, cl.t))
	var pose := "kick" if (kick_t > 0.0 or thunder_t > 0.55) else ("punch" if punch_t > 0.0 else "")
	Fx.draw_hero(self, player_pos + Vector2(0, jump_y), face_x, job, false, pose, palpha)
	Fx.player_draw = false
	draw_weapon(palpha)
	weapon_glow()
	if shield_t > 0.0:
		draw_arc(lantern_pos, 60, 0, TAU, 32, Color(0.5, 0.8, 1.0, 0.6 + 0.3 * sin(Time.get_ticks_msec() * 0.01)), 6)
		draw_circle(lantern_pos, 60, Color(0.4, 0.7, 1.0, 0.12))
	if prayer_t > 0.0:
		draw_line(lantern_pos + Vector2(0, -400), lantern_pos, Color(1.0, 0.95, 0.6, 0.35), 40)
		draw_line(lantern_pos + Vector2(0, -400), lantern_pos, Color(1.0, 1.0, 0.9, 0.5), 14)
	for r in rings:
		var rk: float = r.t / r.life
		var rc: Color = r.col
		draw_arc(r.pos, r.r * rk, 0, TAU, 40, Color(rc.r, rc.g, rc.b, 1.0 - rk), 8)
		draw_arc(r.pos, r.r * rk * 0.8, 0, TAU, 40, Color(1, 1, 1, 0.5 * (1.0 - rk)), 3)
	draw_ult_shows()
	for sl in slashes:
		var sk: float = sl.t / sl.life
		var sa: float = sl.dir.angle()
		draw_arc(sl.pos, 60 + 110 * sk, sa - 1.1, sa + 1.1, 20, Color(1.0, 0.7, 0.5, 1.0 - sk), 18)
		draw_arc(sl.pos, 70 + 110 * sk, sa - 0.9, sa + 0.9, 20, Color(1, 1, 1, 1.0 - sk), 6)
	for bm in beams:
		var bk: float = 1.0 - bm.t / bm.life
		draw_line(bm.a, bm.b, Color(1.0, 1.0, 1.0, bk), 8)
		draw_line(bm.a, bm.b, Color(0.5, 1.0, 0.6, 0.6 * bk), 18)
	for lt in lightning:
		var lk: float = 1.0 - lt.t / lt.life
		var pts2: Array = lt.pts
		for pi in range(pts2.size() - 1):
			var pa: Vector2 = pts2[pi]
			var pb: Vector2 = pts2[pi + 1]
			var mid := (pa + pb) * 0.5 + Vector2(randf_range(-14, 14), randf_range(-14, 14))
			draw_line(pa, mid, Color(0.8, 0.9, 1.0, lk), 5)
			draw_line(mid, pb, Color(0.8, 0.9, 1.0, lk), 5)
			draw_line(pa, pb, Color(0.4, 0.6, 1.0, 0.5 * lk), 12)
	for lm in lava_marks:
		var lk: float = 1.0 - lm.t / 1.2
		draw_arc(lm.pos, 85.0 * lk, 0, TAU, 24, Color(1.0, 0.4, 0.1, 0.8), 3.0)
		draw_circle(lm.pos, 85.0, Color(1.0, 0.3, 0.05, 0.12 + 0.2 * lk))
	if aim_mark_t > 0.0 and aim_mark != null and is_instance_valid(aim_mark) and not aim_mark.dead:
		var am: float = aim_mark_t / 0.5
		var mp: Vector2 = aim_mark.position
		var mr: float = body_r(aim_mark) + 10.0 + 8.0 * am
		var rc := Color(1.0, 0.1, 0.1, 0.5 + 0.5 * am)
		draw_arc(mp, mr, 0.0, TAU, 28, rc, 3.0)
		for k in 4:
			var ka := k * PI * 0.5
			draw_line(mp + Vector2.from_angle(ka) * (mr - 6.0), mp + Vector2.from_angle(ka) * (mr + 8.0), rc, 3.0)
	for zn in zones:
		var za: float = clampf(zn.t / 0.6, 0.0, 1.0) * 0.35
		draw_circle(zn.pos, zn.r, Color(zn.col.r, zn.col.g, zn.col.b, za))
		draw_arc(zn.pos, zn.r, 0, TAU, 28, Color(zn.col.r, zn.col.g, zn.col.b, za * 2.0), 3.0)
	for b in bolts:
		match b.kind:
			"arrow":
				var asz: float = float(b.get("sz", 1.0))
				if b.has("pierce_n"):
					draw_line(b.pos - b.dir * 60.0 * asz, b.pos, Color(0.5, 1.0, 0.75, 0.35), 8.0 * asz)
					draw_line(b.pos - b.dir * 30.0 * asz, b.pos, Color(0.7, 1.0, 0.85, 0.8), 4.0 * asz)
					draw_line(b.pos, b.pos - b.dir.rotated(0.5) * 9.0 * asz, Color(0.8, 1.0, 0.9), 2.0)
					draw_line(b.pos, b.pos - b.dir.rotated(-0.5) * 9.0 * asz, Color(0.8, 1.0, 0.9), 2.0)
				else:
					draw_line(b.pos - b.dir * 22.0, b.pos, Color(0.95, 0.9, 0.7), 3)
				draw_circle(b.pos, 3.0 * asz, Color(1.0, 1.0, 1.0))
			"bigfire":
				for tr in 10:
					draw_circle(b.pos - b.dir * (tr * 16.0), 40 - tr * 3.5, Color(1.0, 0.35 + tr * 0.05, 0.05, 0.45 - tr * 0.04))
				draw_circle(b.pos, 46, Color(1.0, 0.3, 0.05, 0.35))
				draw_circle(b.pos, 34, Color(1.0, 0.5, 0.1))
				draw_circle(b.pos, 22, Color(1.0, 0.8, 0.3))
				draw_circle(b.pos, 10, Color(1.0, 1.0, 0.85))
				for fi in 6:
					var fa := Time.get_ticks_msec() * 0.012 + fi * 1.05
					draw_circle(b.pos + Vector2.from_angle(fa) * 40.0, 7, Color(1.0, 0.6, 0.15, 0.8))
			"fire":
				for tr in 5:
					draw_circle(b.pos - b.dir * (tr * 9.0), 13 - tr * 2, Color(1.0, 0.4 + tr * 0.1, 0.1, 0.5 - tr * 0.08))
				draw_circle(b.pos, 12, Color(1.0, 0.5, 0.1))
				draw_circle(b.pos, 7, Color(1.0, 0.85, 0.4))
				draw_circle(b.pos, 3, Color(1.0, 1.0, 0.9))
			"note":
				var nsz: float = minf(float(b.get("sz", 1.0)), 4.0)
				if nsz > 1.0:
					for tr in 5: draw_circle(b.pos - b.dir * (tr * 12.0), (10.0 - tr * 1.6) * nsz, Color(1.0, 0.9, 0.4, 0.28 - tr * 0.04))
				draw_circle(b.pos, 8 * nsz, Color(1.0, 0.95, 0.5, 0.35))
				draw_circle(b.pos, 5 * nsz, Color(1.0, 0.95, 0.5))
				draw_line(b.pos + Vector2(4, 0) * nsz, b.pos + Vector2(4, -15) * nsz, Color(1.0, 0.95, 0.5), 3 * nsz)
				draw_line(b.pos + Vector2(4, -15) * nsz, b.pos + Vector2(11, -11) * nsz, Color(1.0, 0.95, 0.5), 3 * nsz)
			_:
				draw_circle(b.pos, 11, Color(0.4, 0.7, 1.0, 0.5))
				draw_circle(b.pos, 6, Color(0.9, 0.97, 1.0))
	draw_vfx()
	for q in quakes:
		var qr: float = quake_radius(q.t)
		var qf: float = 1.0 - clampf((q.t - 1.5) / 0.5, 0.0, 1.0)
		draw_set_transform(q.pos, 0, Vector2(1, 0.7))
		draw_circle(Vector2.ZERO, qr * 0.9, Color(0.12, 0.07, 0.04, 0.55 * qf))
		draw_set_transform(Vector2.ZERO, 0, Vector2.ONE)
		for j in 14:
			var ang: float = j * TAU / 14.0 + q.seed
			var seg := Vector2.from_angle(ang)
			var prev: Vector2 = q.pos
			var steps := 6
			for st in steps:
				var u: float = float(st + 1) / steps
				if u * 330.0 > qr: break
				var wob: float = sin(j * 3.1 + st * 2.3 + q.seed) * 22.0
				var nxt: Vector2 = q.pos + (seg * (u * 330.0) + seg.rotated(PI / 2.0) * wob) * Vector2(1, 0.7)
				draw_line(prev, nxt, Color(0.04, 0.02, 0.01, qf), 12.0 * (1.0 - u * 0.6))
				draw_line(prev, nxt, Color(1.0, 0.5, 0.15, 0.85 * qf), 4.0 * (1.0 - u * 0.6))
				prev = nxt
		for di in 16:
			var da: float = di * 2.4 + q.seed
			var dr: float = qr * (0.3 + 0.7 * fmod(di * 0.37, 1.0))
			var rise: float = abs(sin(q.t * 6.0 + di)) * 40.0
			var dp: Vector2 = q.pos + Vector2(cos(da) * dr, sin(da) * dr * 0.7 - rise)
			draw_circle(dp, 4.0 + (di % 3) * 2.0, Color(0.45, 0.32, 0.2, qf))
	for bb in booms2:
		var bk: float = bb.t / 0.7
		draw_circle(bb.pos, 60 + 160 * bk, Color(1.0, 0.45, 0.1, 0.55 * (1.0 - bk)))
		draw_circle(bb.pos, 35 + 90 * bk, Color(1.0, 0.85, 0.4, 0.8 * (1.0 - bk)))
		draw_arc(bb.pos, 80 + 160 * bk, 0, TAU, 32, Color(1.0, 0.7, 0.3, 1.0 - bk), 6)
	for s in shocks:
		var sp: Vector2 = s.pos
		var fade: float = 1.0 - clampf((s.t - 1.05) / 0.45, 0.0, 1.0)
		var gk: float = minf(s.t / 0.6, 1.0)
		# ground splits slowly, glowing from within
		for j in 9:
			var sd: float = s.seed
			var ang: float = j * TAU / 9.0 + sd
			var ln: float = (50.0 + 80.0 * fmod(sd * (j + 1), 1.0)) * gk
			var mid: Vector2 = sp + Vector2.from_angle(ang + 0.3) * ln * 0.5
			var tip: Vector2 = sp + Vector2.from_angle(ang) * ln
			draw_line(sp, mid, Color(0.02, 0.03, 0.08, fade), 9)
			draw_line(mid, tip, Color(0.02, 0.03, 0.08, fade), 7)
			draw_line(sp, mid, Color(0.4, 0.8, 1.0, 0.8 * fade), 3)
			draw_line(mid, tip, Color(0.4, 0.8, 1.0, 0.8 * fade), 2)
		draw_circle(sp, 60 * gk, Color(0.02, 0.03, 0.08, 0.7 * fade))
		draw_circle(sp, 46 * gk * (0.8 + 0.2 * sin(s.t * 14.0)), Color(0.3, 0.7, 1.0, 0.45 * fade))
		# huge blue dragon slowly rising from the crack
		var rise: float = clampf((s.t - 0.25) / 0.7, 0.0, 1.0)
		rise = rise * rise * (3.0 - 2.0 * rise)
		var segs := 11
		for j in segs:
			var jf := float(j) / segs
			var yy := -j * 30.0 * rise
			var xx := sin(j * 0.8 + s.t * 5.0 + s.seed) * 26.0 * rise
			var r := (34.0 - j * 2.2)
			draw_circle(sp + Vector2(xx, yy), r + 10, Color(0.2, 0.5, 1.0, 0.25 * fade))
			draw_circle(sp + Vector2(xx, yy), r, Color(0.3 + 0.4 * jf, 0.7 + 0.2 * jf, 1.0, 0.92 * fade))
			if j % 2 == 0:
				draw_circle(sp + Vector2(xx - r * 0.35, yy - r * 0.3), r * 0.35, Color(0.9, 1.0, 1.0, 0.5 * fade))
		var hx := sin((segs - 1) * 0.8 + s.t * 5.0 + s.seed) * 26.0 * rise
		var hp := sp + Vector2(hx, -(segs - 1) * 30.0 * rise - 16)
		draw_circle(hp, 30, Color(0.75, 0.95, 1.0, fade))
		draw_colored_polygon(PackedVector2Array([hp + Vector2(-24, -16), hp + Vector2(-40, -52), hp + Vector2(-8, -24)]), Color(0.5, 0.85, 1.0, fade))
		draw_colored_polygon(PackedVector2Array([hp + Vector2(24, -16), hp + Vector2(40, -52), hp + Vector2(8, -24)]), Color(0.5, 0.85, 1.0, fade))
		draw_circle(hp + Vector2(-12, -4), 6, Color(1, 1, 1, fade))
		draw_circle(hp + Vector2(12, -4), 6, Color(1, 1, 1, fade))
		draw_circle(hp + Vector2(-12, -4), 3, Color(0.1, 0.2, 0.6, fade))
		draw_circle(hp + Vector2(12, -4), 3, Color(0.1, 0.2, 0.6, fade))
	for fxa in atk_fx:
		if fxa.t < 0.0: continue
		var pr: float = fxa.t
		var st: int = fxa.st
		var rr: float = 66.0 * reach_mult() * STAGE_REACH[st]
		var sw2 := 1.1 + 0.25 * st
		var a0: float = fxa.a - sw2 * fxa.dir
		var a1: float = a0 + 2.0 * sw2 * fxa.dir * minf(1.0, pr * 1.6)
		var al := 1.0 - pr
		var core := Color(1.0, 0.95, 0.9, al)
		var edge := Color(1.0, 0.25, 0.2, 0.8 * al) if st == 0 else (Color(0.8, 0.9, 1.0, 0.85 * al) if st == 1 else (Color(1.0, 0.55, 0.35, 0.9 * al) if st == 2 else Color(1.0, 0.8, 0.3, 0.95 * al)))
		draw_arc(player_pos, rr, minf(a0, a1), maxf(a0, a1), 28, edge, 9.0 + 3.0 * st)
		draw_arc(player_pos, rr, minf(a0, a1), maxf(a0, a1), 28, core, 3.0 + st)
		if st >= 2:
			draw_arc(player_pos, rr * 0.8, minf(a0, a1), maxf(a0, a1), 24, Color(edge.r, edge.g, edge.b, 0.5 * al), 4.0)
	if swing > 0.0 and job != "knight" and job != "ranger" and job != "cleric" and job != "wizard" and job != "bowman":
		draw_arc(player_pos, 60, facing.angle() - 0.9, facing.angle() + 0.9, 12, Color(1, 1, 1, 0.8), 6)
	for sh in eshots:
		draw_line(sh.pos, sh.pos - sh.dir * 26.0, Color(1.0, 0.5, 0.2, 0.5), 5)
		draw_circle(sh.pos, 7, Color(1.0, 0.45, 0.15))
		draw_circle(sh.pos, 3, Color(1.0, 0.95, 0.6))
	for m in meteors:
		if m.t < 0.0: continue
		var f: float = clampf(m.t / 0.75, 0.0, 1.0)
		var ff: float = f * f
		var off := Vector2(-300, -760)
		var head: Vector2 = m.pos + off * (1.0 - ff)
		# ground shadow/target growing as it nears
		draw_circle(m.pos, 16 + 46 * ff, mt(0.0, 0.0, 0.1, 0.25 + 0.3 * ff))
		draw_arc(m.pos, 20 + 50 * (1.0 - f), 0, TAU, 20, mt(0.5, 0.8, 1.0, 0.4 + 0.5 * f), 2.5)
		# comet tail: embers streaming back along the path
		for ti in 18:
			var tf: float = float(ti) / 18.0
			var tp: Vector2 = head - off.normalized() * tf * (140.0 + 260.0 * ff) + Vector2(sin(ti * 2.1 + m.t * 30.0) * 8.0 * tf, 0)
			var tr: float = (26.0 - 24.0 * tf)
			draw_circle(tp, tr * 1.6, mt(0.15, 0.35, 1.0, 0.18 * (1.0 - tf)))
			draw_circle(tp, tr, mt(0.4 + 0.4 * (1.0 - tf), 0.7 + 0.2 * (1.0 - tf), 1.0, 0.7 * (1.0 - tf)))
		# glowing rocky core
		draw_circle(head, 46, mt(0.2, 0.45, 1.0, 0.25))
		draw_circle(head, 32, mt(0.35, 0.65, 1.0, 0.6))
		var rot: float = m.t * 9.0
		var rock := PackedVector2Array()
		for ri in 9:
			var ra: float = rot + ri * TAU / 9.0
			rock.append(head + Vector2.from_angle(ra) * (20.0 + 5.0 * sin(ri * 3.3)))
		draw_colored_polygon(rock, mt(0.12, 0.18, 0.4))
		draw_circle(head + Vector2(3, 3), 11, mt(0.85, 0.95, 1.0, 0.95))
	for b in booms:
		var k: float = minf(b.t / 0.6, 1.0)
		var sc: float = clampf(1.0 - (b.t - 0.5) / 1.1, 0.0, 1.0)
		# lingering crater scar
		draw_set_transform(b.pos, 0, Vector2(1, 0.55))
		draw_circle(Vector2.ZERO, 46, mt(0.02, 0.03, 0.08, 0.7 * sc))
		draw_arc(Vector2.ZERO, 46, 0, TAU, 24, mt(0.4, 0.75, 1.0, 0.8 * sc), 3)
		draw_circle(Vector2.ZERO, 30, mt(0.3, 0.6, 1.0, 0.35 * sc))
		draw_set_transform(Vector2.ZERO, 0, Vector2.ONE)
		# flying debris
		for di in 8:
			var da: float = di * TAU / 8.0 + b.seed
			var dd: float = 90.0 * k * (0.5 + 0.5 * fmod(b.seed * (di + 1), 1.0))
			var dp: Vector2 = b.pos + Vector2(cos(da) * dd, sin(da) * dd * 0.6 - sin(k * PI) * 60.0)
			draw_circle(dp, 5.0 * (1.0 - k) + 1.0, mt(0.5, 0.8, 1.0, 1.0 - k))
		draw_circle(b.pos, 30 + 70 * k, mt(0.25, 0.5, 1.0, 0.6 * (1.0 - k)))
		draw_circle(b.pos, 18 + 40 * k, mt(0.7, 0.9, 1.0, 0.9 * (1.0 - k)))
		draw_arc(b.pos, 40 + 90 * k, 0, TAU, 24, mt(0.5, 0.8, 1.0, 1.0 - k), 5)
		# rising pillar of light
		draw_rect(Rect2(b.pos.x - 14 * (1.0 - k), b.pos.y - 160 * k, 28 * (1.0 - k), 160 * k), mt(0.6, 0.85, 1.0, 0.5 * (1.0 - k)))
	if meteor_flash > 0.0:
		draw_rect(Rect2(cam.get_screen_center_position() - Vector2(1100, 640), Vector2(2200, 1280)), mt(0.5, 0.8, 1.0, meteor_flash * 1.0))

func meteor_pow() -> float:
	return fx_power()

func mt(r: float, g: float, b: float, al := 1.0) -> Color:
	# meteor colour deepens and shifts hue with level / promotion: pale cyan -> blue -> violet (rank 1) -> crimson (rank 2)
	var p := meteor_pow()
	var hue := lerpf(0.5, 0.62, p)
	if rank >= 2: hue = 0.95
	elif rank >= 1: hue = 0.78
	var c := Color(r, g, b, al)
	return Color.from_hsv(fposmod(c.h + hue - 0.6, 1.0), clampf(c.s * lerpf(0.45, 1.1, p), 0.0, 1.0), c.v, al)

func weapon_glow() -> void:
	var aura := Fx.elem_color(Fx.hero_elem)
	aura.a = 0.12 + 0.18 * fx_power()
	draw_circle(player_pos + Vector2(0, 17), 24.0 + 10.0 * fx_power(), aura)
	draw_arc(player_pos + Vector2(0, 17), 26.0 + 10.0 * fx_power(), 0, TAU, 24, Color(aura.r, aura.g, aura.b, 0.35), 2.0)
	var sgn := 1.0 if face_x >= 0.0 else -1.0
	var base := player_pos + Vector2(sgn * 21.0, 6.0)
	var gp := base + Vector2(sgn * 4, -28)
	match job:
		"knight":
			gp = player_pos + Vector2.from_angle(facing.angle()) * 60.0 if swing > 0.0 else base + Vector2(sgn * 4, -28)
		"ranger": gp = base + Vector2(sgn * 5, -8)
		"cleric": gp = base + Vector2(sgn * 4, 6)
		"wizard": gp = base + Vector2(sgn * 4, -30)
		"bowman": gp = base + Vector2(sgn * 8, -16)
		"monk": gp = player_pos + facing * 26.0
	var col := Fx.elem_color(Fx.hero_elem)
	var pul := 1.0 + 0.2 * sin(Time.get_ticks_msec() * 0.012)
	var rad := (9.0 + 7.0 * weapon_lv) * pul
	for gi in 3:
		var c2 := col
		c2.a = 0.10 + 0.05 * weapon_lv - gi * 0.03
		draw_circle(gp, rad * (1.0 - gi * 0.3), c2)
	if weapon_lv >= 2:
		var ta := Time.get_ticks_msec() * 0.006
		for si in weapon_lv:
			var sp := gp + Vector2(cos(ta + si * 1.7), sin(ta * 1.3 + si * 1.7)) * (rad + 6.0)
			draw_circle(sp, 2.0, Color(col.r, col.g, col.b, 0.9))

func draw_sword(hilt: Vector2, tip: Vector2, blade: Color) -> void:
	var dv := (tip - hilt).normalized()
	var nv := dv.rotated(PI / 2.0)
	var L := hilt.distance_to(tip)
	var gd := hilt + dv * 8.0
	var shoulder := gd + dv * 6.0
	var tip2 := tip
	var tp := PackedVector2Array([shoulder + nv * 7.0, shoulder + dv * (L * 0.72) + nv * 6.5, tip2, shoulder + dv * (L * 0.72) - nv * 6.5, shoulder - nv * 7.0])
	draw_colored_polygon(tp, Color(0.06, 0.06, 0.1))
	var ip := PackedVector2Array([shoulder + nv * 5.0, shoulder + dv * (L * 0.72) + nv * 4.6, tip2 - dv * 2.5, shoulder + dv * (L * 0.72) - nv * 4.6, shoulder - nv * 5.0])
	draw_colored_polygon(ip, blade)
	draw_line(shoulder - nv * 2.5, tip2 - dv * 5.0 - nv * 1.0, Color(blade.r * 0.55, blade.g * 0.6, blade.b * 0.7), 3.0)
	draw_line(shoulder + dv * 3.0, tip2 - dv * 6.0, Color(1, 1, 1, 0.9), 1.5)
	draw_line(gd + nv * 11.0, gd - nv * 11.0, Color(0.06, 0.04, 0.02), 6)
	draw_line(gd + nv * 10.0, gd - nv * 10.0, Color(0.95, 0.78, 0.28), 3.5)
	draw_line(hilt, gd, Color(0.35, 0.2, 0.1), 5)
	draw_circle(hilt, 4.0, Color(0.95, 0.78, 0.28))

func draw_weapon(a: float) -> void:
	var ec := Fx.elem_color(Fx.hero_elem)
	var blade := Color(0.9, 0.95, 1.0).lerp(ec, 0.2 + 0.15 * weapon_lv)
	var sgn := 1.0 if face_x >= 0.0 else -1.0
	var base := player_pos + Vector2(sgn * 21.0, 6.0)
	match job:
		"knight":
			if swing > 0.0:
				var prog := 1.0 - swing / swing_len
				var sw: float = PI if rank >= 2 else 0.85
				var ang := facing.angle() + lerpf(-sw, sw, prog)
				var dv := Vector2.from_angle(ang)
				var nv := dv.rotated(PI / 2.0)
				var hilt := player_pos + dv * 14.0
				var tip := player_pos + dv * ((88.0 if rank >= 2 else 80.0) * reach_mult())
				pass
			else:
				pass
		"ranger":
			pass
		"cleric":
			if swing > 0.0:
				var lb := base + Vector2(sgn * 4, 6)
				for ni in 3:
					var npos := lb + Vector2(sgn * (16 + ni * 14), -14 - ni * 10 - (1.0 - swing / swing_len) * 12.0)
					draw_circle(npos, 4, Color(1.0, 0.95, 0.5, 0.9))
					draw_line(npos + Vector2(4, 0), npos + Vector2(4, -12), Color(1.0, 0.95, 0.5, 0.9), 2)
		"wizard":
			if swing > 0.0:
				var top := base + Vector2(sgn * 4, -30)
				var pul := 1.0 + 0.3 * sin(Time.get_ticks_msec() * 0.03)
				draw_circle(top, 16 * pul, Color(ec.r, ec.g, ec.b, 0.35))
				draw_circle(top, 7 * pul, Color(1.0, 0.95, 0.6, 0.8))

var keep_badge: Label
var catalog_on := false
var cam_shift := Vector2.ZERO
var cat
var atk_anim := 0.0
var last_atk_cd := 0.0

func _draw_hud() -> void:
	var font := ThemeDB.fallback_font
	if keep_badge != null:
		keep_badge.visible = chosen and not over and keep_can()
	if keep_report_t > 0.0 and keep_report.size() > 0:
		keep_report_t -= get_process_delta_time()
		var ra := clampf(keep_report_t, 0.0, 1.0)
		var rp := Vector2(520, 150)
		for ri in keep_report.size():
			hds(font, rp + Vector2(14, 16 + ri * 17), str(keep_report[ri]), HORIZONTAL_ALIGNMENT_LEFT, 220, 14 if ri == 0 else 11, Color(1.0, 0.92 if ri == 0 else 0.8, 0.5, ra))
	if touch_seen and chosen and not over:
		var so := stick_o if stick_id >= 0 else Vector2(150, 560)
		hudc.draw_circle(so, 90.0, Color(1, 1, 1, 0.08))
		hudc.draw_arc(so, 90.0, 0, TAU, 40, Color(1, 1, 1, 0.3), 3)
		hudc.draw_circle(so + stick_v * 90.0, 36.0, Color(1, 1, 1, 0.3))
		hudc.draw_circle(ATK_BTN, 62.0, Color(1, 0.4, 0.3, 0.35 if atk_touch_id >= 0 else 0.18))
		hudc.draw_arc(ATK_BTN, 62.0, 0, TAU, 40, Color(1, 0.6, 0.5, 0.6), 3)
		hudc.draw_circle(AUTOATK_BTN, 38.0, Color(0.3, 1.0, 0.5, 0.3) if atk_auto else Color(0.5, 0.5, 0.5, 0.18))
		hudc.draw_arc(AUTOATK_BTN, 38.0, 0, TAU, 32, Color(0.5, 1.0, 0.6, 0.6) if atk_auto else Color(0.7, 0.7, 0.7, 0.5), 3)
		hds(font, AUTOATK_BTN + Vector2(-26, -2), "AUTO", HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color(1, 1, 1, 0.85))
		hds(font, AUTOATK_BTN + Vector2(-14, 16), L("ON") if atk_auto else L("OFF"), HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color(1, 1, 1, 0.85))
		hds(font, ATK_BTN + Vector2(-26, 8), "ATTACK", HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color(1, 1, 1, 0.8))
	# castle HP bar
	var ratio := clampf(float(lantern_hp) / float(lantern_max), 0.0, 1.0)
	hudc.draw_rect(Rect2(438, 46, 404, 24), Color.BLACK)
	hudc.draw_rect(Rect2(440, 48, 400 * ratio, 20), Color(1.0 - ratio, 0.8 * ratio + 0.15, 0.2))
	var cap_r := clampf(float(barrier_hp) / float(maxi(barrier_max, 1)), 0.0, 1.0)
	if barrier_hp > 0:
		hudc.draw_rect(Rect2(440, 48, 400 * cap_r, 20), Color(0.35, 0.65, 1.0))
		hudc.draw_rect(Rect2(440, 48, 400 * cap_r, 6), Color(0.7, 0.9, 1.0, 0.5))
		hds(font, Vector2(520, 64), L("BARRIER %d/%d") % [barrier_hp, barrier_max], HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color.WHITE)
	else:
		hds(font, Vector2(560, 64), L("CASTLE HP %d/%d") % [maxi(lantern_hp, 0), lantern_max], HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color.WHITE)
	hds(font, Vector2(850, 64), L("Castle %d/%d") % [maxi(lantern_hp, 0), lantern_max], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color(0.6, 1.0, 0.7))
	var nb := (wave / 10 + 1) * 10
	var btxt := "BOSS WAVE!" if (wave % 10 == 0 and wave > 0) else L("Boss in %d wave%s") % [nb - wave, "" if (nb - wave == 1 or Fx.lang == "ko") else "s"]
	hds(font, Vector2(850, 82), btxt, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color(1.0, 0.55, 0.4))
	if tip_t > 0.0:
		tip_t -= 0.016
		var ta: float = clampf(tip_t / 1.0, 0.0, 1.0)
		hudc.draw_rect(Rect2(250, 236, 780, 30), Color(0.25, 0.18, 0.02, 0.95 * ta))
		hudc.draw_rect(Rect2(250, 236, 780, 30), Color(1.0, 0.8, 0.25, ta), false, 3.0)
		hds(font, Vector2(270, 258), tip_text, HORIZONTAL_ALIGNMENT_LEFT, 740, 20, Color(1.0, 0.95, 0.6, ta))
	elif wave >= 35 and earrings < 2:
		hudc.draw_rect(Rect2(250, 236, 780, 30), Color(0.3, 0.05, 0.05, 0.92))
		hudc.draw_rect(Rect2(250, 236, 780, 30), Color(1.0, 0.3, 0.3), false, 3.0)
		hds(font, Vector2(270, 258), L("Stuck? You MUST buy Life Earrings (shop B) - monsters are much stronger now!"), HORIZONTAL_ALIGNMENT_LEFT, 740, 18, Color(1.0, 0.8, 0.7))
	hds(font, Vector2(520, 92), L("ATK +%d    MAG +%d") % [atk_bonus, mag_bonus], HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color(1, 0.9, 0.6))
	if boss_ref != null and is_instance_valid(boss_ref) and not boss_ref.dead:
		var br := clampf(float(boss_ref.hp) / boss_ref.max_hp, 0.0, 1.0)
		hudc.draw_rect(Rect2(438, 76, 404, 14), Color.BLACK)
		hudc.draw_rect(Rect2(440, 78, 400 * br, 10), Color(0.8, 0.15, 0.2))
		hds(font, Vector2(600, 88), L("BOSS  %d/%d") % [boss_ref.hp, boss_ref.max_hp], HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color.WHITE)
	hds(font, Vector2(20, 158), L("Kills %d    Keep: %s    Char Lv %d") % [total_kills, L(KEEP_NAMES[keep_stage]), char_lv()], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color(1, 0.8, 0.8))
	var xr := clampf(float(xp) / float(xp_need()), 0.0, 1.0)
	hudc.draw_rect(Rect2(20, 700, 404, 14), Color.BLACK)
	hudc.draw_rect(Rect2(22, 702, 400 * xr, 10), Color(0.5, 0.8, 1.0))
	hds(font, Vector2(32, 712), L("LV %d   XP %d/%d") % [level, xp, xp_need()], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color.WHITE)
	var jd: Dictionary = JOBS[job]
	var keys := ["Q", "E", "R", "F"]
	var hso := slot_order()
	for k in 4:
		var i: int = hso[k]
		var sk: Array = jd.skills[i]
		var col: Color = jd.col
		var c := Vector2(868 + k * 72, 664)
		var cdv: float = cds[i]
		var ready: bool = cdv <= 0.0
		var locked: bool = level < skill_unlock(i)
		hudc.draw_rect(Rect2(c - Vector2(32, 32), Vector2(64, 64)), Color(0.08, 0.08, 0.12, 0.9))
		hudc.draw_circle(c + Vector2(0, -4), 18, col.darkened(0.2))
		Fx.skill_glyph(hudc, str(sk[0]), c + Vector2(0, -4), col)
		hds(font, c + Vector2(-30, 28), evo_name(i), HORIZONTAL_ALIGNMENT_LEFT, 60, 11, Color(0.85, 0.85, 0.9))
		if locked:
			hudc.draw_rect(Rect2(c - Vector2(32, 32), Vector2(64, 64)), Color(0, 0, 0, 0.75))
			hds(font, c + Vector2(-17, 6), L("Lv %d") % skill_unlock(i), HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color(0.8, 0.8, 0.9))
		elif not req_ok(i):
			hudc.draw_rect(Rect2(c - Vector2(32, 32), Vector2(64, 64)), Color(0.15, 0, 0, 0.6))
			hds(font, c + Vector2(-30, 2), "needs", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(1.0, 0.6, 0.5))
			hds(font, c + Vector2(-30, 14), req_name(i), HORIZONTAL_ALIGNMENT_LEFT, 60, 11, Color(1.0, 0.8, 0.6))
		elif not ready:
			var frac: float = clampf(cdv / (float(sk[1]) * cdm()), 0.0, 1.0)
			var pts := PackedVector2Array([c])
			var steps := 24
			for s in steps + 1:
				var ang := -PI / 2.0 + TAU * frac * float(s) / steps
				pts.append(c + Vector2(cos(ang), sin(ang)) * 46.0)
			var clipped := PackedVector2Array()
			for p in pts: clipped.append(Vector2(clampf(p.x, c.x - 32, c.x + 32), clampf(p.y, c.y - 32, c.y + 32)))
			hudc.draw_colored_polygon(clipped, Color(0, 0, 0, 0.7))
			hds(font, c + Vector2(-8, 8), str(ceili(cdv)), HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color.WHITE)
		var bc := col if ready else Color(0.35, 0.35, 0.4)
		hudc.draw_rect(Rect2(c - Vector2(32, 32), Vector2(64, 64)), bc, false, 3.0)
		hds(font, c + Vector2(-30, -37), keys[k], HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color.WHITE)
	# active effects with remaining time
	var buffs: Array = []
	if buff_t > 0.0: buffs.append(["Haste", buff_t, Color(1.0, 0.9, 0.3)])
	if shield_t > 0.0: buffs.append(["Aegis", shield_t, Color(0.6, 0.8, 1.0)])
	if move_buff_t > 0.0: buffs.append(["Swift", move_buff_t, Color(0.6, 1.0, 0.7)])
	if rapid_t > 0.0: buffs.append(["Rapid fire", rapid_t, Color(1.0, 0.7, 0.4)])
	if prayer_t > 0.0: buffs.append(["Prayer", prayer_t, Color(1.0, 0.95, 0.6)])
	var by0 := 182.0
	for bf in buffs:
		var bn: String = str(bf[0])
		buff_max[bn] = maxf(float(buff_max.get(bn, 0.0)), float(bf[1]))
		var bfrac: float = clampf(float(bf[1]) / float(buff_max[bn]), 0.0, 1.0)
		hudc.draw_rect(Rect2(1062, by0, 200, 20), Color(0.05, 0.05, 0.1, 0.8))
		hudc.draw_rect(Rect2(1062, by0, 200.0 * bfrac, 20), Color(bf[2].r, bf[2].g, bf[2].b, 0.45))
		hds(font, Vector2(1068, by0 + 15), L(bn), HORIZONTAL_ALIGNMENT_LEFT, 120, 13, Color.WHITE)
		hds(font, Vector2(1216, by0 + 15), "%.1fs" % float(bf[1]), HORIZONTAL_ALIGNMENT_LEFT, -1, 13, bf[2])
		by0 += 23.0
	if buffs.is_empty(): buff_max.clear()
	for ri in recent_items:
		hudc.draw_rect(Rect2(1062, by0, 200, 20), Color(0.05, 0.1, 0.05, 0.8))
		hds(font, Vector2(1068, by0 + 15), L("Used: %s") % L(str(ri[0])), HORIZONTAL_ALIGNMENT_LEFT, 190, 13, Color(0.7, 1.0, 0.7, clampf(float(ri[1]), 0.0, 1.0)))
		by0 += 23.0
	# ultimate slot (C) with on/off switch
	var uc := ULT_POS
	var ucol: Color = jd.col
	hudc.draw_rect(Rect2(uc - Vector2(32, 32), Vector2(64, 64)), Color(0.12, 0.05, 0.05, 0.92))
	hudc.draw_circle(uc + Vector2(0, -4), 18, ucol.darkened(0.1) if ult_on else Color(0.3, 0.3, 0.33))
	hudc.draw_arc(uc + Vector2(0, -4), 12, 0, TAU, 20, Color(1, 1, 1, 0.8), 2.0)
	hds(font, uc + Vector2(-30, 28), L(str(ULT_NAMES[job])), HORIZONTAL_ALIGNMENT_LEFT, 60, 11, Color(1.0, 0.85, 0.7))
	if level < ULT_LEVEL:
		hudc.draw_rect(Rect2(uc - Vector2(32, 32), Vector2(64, 64)), Color(0, 0, 0, 0.75))
		hds(font, uc + Vector2(-17, 6), L("Lv %d") % ULT_LEVEL, HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color(0.8, 0.8, 0.9))
	elif ult_cd > 0.0 or not ult_on:
		hudc.draw_rect(Rect2(uc - Vector2(32, 32), Vector2(64, 64)), Color(0, 0, 0, 0.6))
		if ult_cd > 0.0: hds(font, uc + Vector2(-8, 8), str(ceili(ult_cd)), HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color.WHITE)
	hudc.draw_rect(Rect2(uc - Vector2(32, 32), Vector2(64, 64)), Color(1.0, 0.45, 0.3) if (ult_on and ult_cd <= 0.0 and level >= ULT_LEVEL) else Color(0.35, 0.35, 0.4), false, 3.0)
	hudc.draw_rect(Rect2(uc + Vector2(-32, -32), Vector2(18, 18)), Color(0.0, 0.0, 0.0, 0.85))
	hds(font, uc + Vector2(-28, -18), "C", HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color(1.0, 0.95, 0.6))
	hudc.draw_rect(Rect2(uc + Vector2(-32, -58), Vector2(64, 20)), Color(0.1, 0.4, 0.2, 1.0) if ult_on else Color(0.3, 0.1, 0.1, 1.0))
	hds(font, uc + Vector2(-28, -43), L("Auto ON") if ult_on else L("Auto OFF"), HORIZONTAL_ALIGNMENT_LEFT, 60, 11, Color.WHITE)
	hudc.draw_rect(Rect2(uc + Vector2(-64, -84), Vector2(96, 22)), Color(0.45, 0.3, 0.05, 0.92) if passive_on else Color(0.15, 0.15, 0.2, 0.9))
	hudc.draw_rect(Rect2(uc + Vector2(-64, -84), Vector2(96, 22)), Color(1.0, 0.8, 0.3) if passive_on else Color(0.4, 0.4, 0.45), false, 2.0)
	hds(font, uc + Vector2(-60, -68), "[G] " + L(str(PASSIVE_NAMES[job])), HORIZONTAL_ALIGNMENT_LEFT, 90, 11, Color.WHITE)
	# gold / weapon / items / sub skill
	hudc.draw_circle(Vector2(32, 52), 12, Color(0.1, 0.07, 0.0))
	hudc.draw_circle(Vector2(32, 52), 10, Color(1.0, 0.82, 0.2))
	hudc.draw_arc(Vector2(32, 52), 6, 0.4, 2.6, 8, Color(1.0, 0.97, 0.7), 2.0)
	hds(font, Vector2(52, 60), Fx.fmt(gold), HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color(1.0, 0.85, 0.3))
	hds(font, Vector2(20, 82), "%s  [%s]" % [L(WEAPONS[job][weapon_tier()]), L(["Novice", "Class Change", "Promoted", "Promoted 2", "Promoted 3"][rank])], HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(0.8, 0.9, 1.0))
	hds(font, Vector2(20, 96), L("Element: %s%s") % [L(Fx.hero_elem), L("  + Prism Necklace") if Fx.necklace else ""], HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Fx.elem_color(Fx.hero_elem))
	for si in inv_cap():
		var sp := Vector2(20 + si * 34, 108)
		hudc.draw_rect(Rect2(sp, Vector2(30, 30)), Color(0.08, 0.08, 0.12, 0.9))
		hudc.draw_rect(Rect2(sp, Vector2(30, 30)), Color(0.5, 0.5, 0.6), false, 1.0)
		hds(font, sp + Vector2(2, 9), str(si + 1), HORIZONTAL_ALIGNMENT_LEFT, -1, 8, Color(1, 1, 1, 0.7))
		if si < inv_kinds().size():
			var ik: String = str(inv_kinds()[si])
			hudc.draw_set_transform(sp, 0.0, Vector2(30.0 / 44.0, 30.0 / 44.0))
			draw_shop_icon(hudc, ik, true)
			hudc.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			hds(font, sp + Vector2(18, 29), "x%d" % inv_count(ik), HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(1.0, 1.0, 0.5))
			hudc.draw_set_transform(sp, 0.0, Vector2(30.0 / 44.0, 30.0 / 44.0))
			hudc.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			hds(font, sp + Vector2(2, 9), str(si + 1), HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color(1, 1, 1, 0.9))
	for i in 6:
		hds(font, Vector2(868 + i * 72 + 2, 626), L("Lv%d") % skill_lv[hso[i] if i < 4 else i], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color(1.0, 0.9, 0.5))
	if rank >= 1 and sub_job != "":
		var tc := Vector2(796, 664)
		var tcd: float = cds[4]
		hudc.draw_rect(Rect2(tc - Vector2(32, 32), Vector2(64, 64)), Color(0.08, 0.08, 0.12, 0.9))
		hds(font, tc + Vector2(-30, -12), "T", HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color.WHITE)
		hds(font, tc + Vector2(-30, 10), str(JOBS[sub_job].skills[0][0]), HORIZONTAL_ALIGNMENT_LEFT, 60, 13, Color(0.9, 0.9, 1.0))
		if tcd > 0.0: hds(font, tc + Vector2(-8, 28), str(ceili(tcd)), HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color(1, 0.6, 0.6))
		hudc.draw_rect(Rect2(tc - Vector2(32, 32), Vector2(64, 64)), JOBS[sub_job].col, false, 3.0)
	var pr := clampf(float(player_hp) / float(player_max), 0.0, 1.0)
	hudc.draw_rect(Rect2(20, 176, 204, 18), Color.BLACK)
	hudc.draw_rect(Rect2(22, 178, 200 * pr, 14), Color(0.3, 0.85, 0.4) if pr > 0.35 else Color(0.9, 0.2, 0.2))
	hds(font, Vector2(28, 190), L("HP %d/%d") % [maxi(player_hp, 0), player_max], HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color.WHITE)
	hds(font, Vector2(20, 222), "%s %d  %s %d  %s %d  %s %d" % [L("fire"), Fx.mastery.fire, L("water"), Fx.mastery.water, L("wind"), Fx.mastery.wind, L("earth"), Fx.mastery.earth], HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(1.0, 0.8, 0.6))
	var gl := ""
	var gv := 0.0
	var gc := Color(1.0, 0.4, 0.3)
	match job:
		"knight":
			gl = L("RAGE %d") % int(gim); gv = gim / 100.0; gc = Color(1.0, 0.3, 0.2) if gim >= 100.0 else Color(0.9, 0.5, 0.3)
		"monk":
			gl = L("COMBO %d") % combo; gv = minf(1.0, combo_t / Data.COMBO_WINDOW) if combo > 0 else 0.0; gc = Color(1.0, 0.7, 0.2)
		"cleric":
			gl = L("Attack song") if song == 0 else L("Guard song"); gv = 1.0; gc = Color(1.0, 0.85, 0.4) if song == 0 else Color(0.5, 0.8, 1.0)
		"ranger":
			var mkn := 0
			for me in enemies: if is_instance_valid(me) and not me.dead and me.marked: mkn += 1
			gl = L("MARKS %d") % mkn; gv = minf(1.0, float(mkn) / 8.0); gc = Color(0.75, 0.35, 1.0)
	if gl != "":
		hudc.draw_rect(Rect2(440, 148, 404, 18), Color.BLACK)
		hudc.draw_rect(Rect2(442, 150, 400 * gv, 14), gc)
		hds(font, Vector2(450, 163), gl, HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color.WHITE)
	hds(font, Vector2(20, 210), L("STR %d  DEX %d  CON %d  INT %d  WIS %d") % [stats.str, stats.dex, stats.con, stats.int, stats.wis], HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(0.9, 0.9, 0.7))
	# tooltips
	var mp := hudc.get_local_mouse_position()
	var tip: Array = []
	var tpos := mp
	for tk_i in 4:
		var ti: int = hso[tk_i]
		var tc := Vector2(868 + tk_i * 72, 664)
		if Rect2(tc - Vector2(32, 32), Vector2(64, 64)).has_point(mp):
			var tk: Array = JOBS[job].skills[ti]
			tip = [L("%s   (Lv %d, tier %d)") % [evo_name(ti), skill_lv[ti], skill_tier(ti) + 1], L(SKILL_DESC[job][ti]), L("Cooldown %.0fs   Unlocks at Lv %d") % [float(tk[1]) * cdm(), skill_unlock(ti)]]
			if req_name(ti) != "": tip.append(L("Needs %s cast within 10s (combo x1.5)") % L(req_name(ti)))
	for si2 in inv_kinds().size():
		if Rect2(20 + si2 * 34, 108, 30, 30).has_point(mp): tip = [str(inv_kinds()[si2]).capitalize(), L(ITEM_DESC[inv_kinds()[si2]])]
	if rank >= 1 and sub_job != "":
		var ttc := Vector2(796, 664)
		if Rect2(ttc - Vector2(32, 32), Vector2(64, 64)).has_point(mp): tip = ["T: " + str(JOBS[sub_job].skills[0][0]), L(SKILL_DESC[sub_job][0])]
	if tip.size() > 0:
		var tw := 330.0
		var tx := clampf(tpos.x - tw, 4.0, 1280.0 - tw - 4.0)
		var ty := tpos.y - 24.0 - tip.size() * 22.0
		hudc.draw_rect(Rect2(tx, ty, tw, tip.size() * 22.0 + 12), Color(0.04, 0.04, 0.08, 0.95))
		hudc.draw_rect(Rect2(tx, ty, tw, tip.size() * 22.0 + 12), Color(0.8, 0.7, 0.3), false, 2.0)
		for li in tip.size():
			hds(font, Vector2(tx + 8, ty + 22 + li * 22), str(tip[li]), HORIZONTAL_ALIGNMENT_LEFT, int(tw) - 14, 14, Color(1.0, 0.9, 0.5) if li == 0 else Color(0.9, 0.9, 0.95))
	# advanced skills row
	for ae in 2:
		var ac := Vector2(868 + (4 + ae) * 72, 664)
		var an: String = evo_name(4 + ae)
		var ajc: Color = JOBS[job].col
		var alocked: bool = level < ADV_LEVELS[ae]
		hudc.draw_rect(Rect2(ac - Vector2(32, 32), Vector2(64, 64)), Color(0.08, 0.08, 0.12, 0.9))
		Fx.skill_glyph(hudc, str(ADV[job][ae][0]), ac + Vector2(0, -4), ajc)
		hds(font, ac + Vector2(-30, 28), an, HORIZONTAL_ALIGNMENT_LEFT, 60, 11, Color(0.85, 0.85, 0.9))
		hds(font, ac + Vector2(-30, -37), ADV_KEYS[ae], HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color.WHITE)
		if alocked:
			hudc.draw_rect(Rect2(ac - Vector2(32, 32), Vector2(64, 64)), Color(0, 0, 0, 0.75))
			hds(font, ac + Vector2(-17, 6), L("Lv %d") % ADV_LEVELS[ae], HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color(0.8, 0.8, 0.9))
		elif cds[5 + ae] > 0.0:
			hudc.draw_rect(Rect2(ac - Vector2(32, 32), Vector2(64, 64)), Color(0, 0, 0, 0.6))
			hds(font, ac + Vector2(-8, 8), str(ceili(cds[5 + ae])), HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color.WHITE)
		hudc.draw_rect(Rect2(ac - Vector2(32, 32), Vector2(64, 64)), ajc if (not alocked and cds[5 + ae] <= 0.0) else Color(0.35, 0.35, 0.4), false, 3.0)
		if Rect2(ac - Vector2(32, 32), Vector2(64, 64)).has_point(hudc.get_local_mouse_position()):
			var mp2 := hudc.get_local_mouse_position()
			var tx2 := clampf(mp2.x - 330.0, 4.0, 946.0)
			hudc.draw_rect(Rect2(tx2, mp2.y - 78, 330, 70), Color(0.04, 0.04, 0.08, 0.95))
			hudc.draw_rect(Rect2(tx2, mp2.y - 78, 330, 70), Color(0.8, 0.7, 0.3), false, 2.0)
			hds(font, Vector2(tx2 + 8, mp2.y - 56), L("%s   (unlocks Lv %d)") % [an, ADV_LEVELS[ae]], HORIZONTAL_ALIGNMENT_LEFT, 314, 14, Color(1.0, 0.9, 0.5))
			hds(font, Vector2(tx2 + 8, mp2.y - 34), L(ADV_DESC[job][ae]), HORIZONTAL_ALIGNMENT_LEFT, 314, 14, Color(0.9, 0.9, 0.95))
			hds(font, Vector2(tx2 + 8, mp2.y - 14), L("Cooldown %.0fs") % (float(ADV[job][ae][1]) * cdm()), HORIZONTAL_ALIGNMENT_LEFT, 314, 14, Color(0.8, 0.8, 0.9))
	# polish: bar frames, vignette
	hudc.draw_rect(Rect2(438, 46, 404, 24), Color(0.85, 0.7, 0.3), false, 2.0)
	hudc.draw_rect(Rect2(440, 48, 400 * clampf(float(lantern_hp) / float(lantern_max), 0.0, 1.0), 6), Color(1, 1, 1, 0.22))
	hudc.draw_rect(Rect2(20, 176, 204, 18), Color(0.85, 0.7, 0.3), false, 2.0)
	for vi in 9:
		hudc.draw_rect(Rect2(vi * 16, vi * 9, 1280 - vi * 32, 720 - vi * 18), Color(0, 0, 0, 0.05), false, 16.0)
	if saved_flash > 0.0:
		hds(font, Vector2(20, 232), "Autosaved", HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color(0.6, 1.0, 0.8, minf(1.0, saved_flash)))
	if flash_t > 0.0:
		hudc.draw_rect(Rect2(0, 0, 1280, 720), Color(1, 1, 1, flash_t * 1.2))
	# minimap (top right): castle, hero, monsters, boss
	var mm := Rect2(-400, -400, 180, 101)  # minimap hidden: the whole field is always on screen
	var ms := mm.size.x / WORLD.x
	hudc.draw_rect(mm.grow(3), Color(0, 0, 0, 0.8))
	hudc.draw_rect(mm, Color(0.1, 0.11, 0.15, 0.92))
	hudc.draw_arc(mm.position + lantern_pos * ms, 300.0 * ms, 0, TAU, 24, Color(0.5, 0.7, 1.0, 0.6), 1.5)
	hudc.draw_circle(mm.position + lantern_pos * ms, 3.0, Color(1.0, 0.75, 0.25))
	for me in enemies:
		if me.dead: continue
		var mp3: Vector2 = mm.position + me.position * ms
		if me.kind == "boss":
			var bp := 1.0 + 0.3 * sin(Time.get_ticks_msec() * 0.01)
			hudc.draw_circle(mp3, 5.0 * bp, Color(1.0, 0.2, 0.2))
			hudc.draw_arc(mp3, 7.0 * bp, 0, TAU, 12, Color(1.0, 0.9, 0.3), 1.5)
		else:
			hudc.draw_circle(mp3, 1.6 if me.kind != "ogre" else 2.6, Color(1.0, 0.35, 0.35))
	hudc.draw_circle(mm.position + player_pos * ms, 3.0, Color(0.4, 1.0, 0.5))
	var vsz := Vector2(1280, 720) / CAM_ZOOM * ms
	hudc.draw_rect(Rect2(mm.position + player_pos * ms - vsz / 2.0, vsz), Color(1, 1, 1, 0.5), false, 1.0)
	hudc.draw_rect(mm.grow(3), Color(0.85, 0.7, 0.3), false, 2.0)
