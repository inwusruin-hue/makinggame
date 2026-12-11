extends Control
# Sound / effect number chart and skill-effect checklist, built on the game's real sounds and effects.
var m
var mode := "skill"
var speed := 1.0
var zoom_mul := 1.0
var effects: Array = []
var sound_keys: Array = []
var cur := -1
var cfg := ConfigFile.new()
var content: VBoxContainer
var search: LineEdit
var title_lbl: Label
var info_lbl: Label
var num_edit: LineEdit
var right_edit: LineEdit
var memo_edit: LineEdit
var tab_btns := {}
var job_filter := "all"
var status_filter := "all"
var sel_key := ""
var speed_btns := []
var zoom_btns := []
var scroll: ScrollContainer
const JOBS_ORDER := ["monk", "knight", "ranger", "cleric", "wizard"]
const KO_JOB := {"monk": "무도가", "knight": "기사", "ranger": "궁수", "cleric": "성직자", "wizard": "마법사"}
const SOUND_KO := {"boom": "폭발", "whistle": "휘파람", "hit": "타격", "whoosh": "바람 가르기", "thump": "쿵", "curse": "저주", "note": "음표", "punch": "주먹", "slash": "베기", "stab": "찌르기", "fireball": "화염구", "harp": "하프", "crack": "갈라짐", "rise": "상승음", "crasher": "분쇄", "assassin": "암살", "warcry": "함성", "vanish": "사라짐", "clang": "쇳소리", "thwip": "화살", "chime": "종소리", "zap": "번개", "bassboom": "저음 폭발", "crunch": "으스러짐", "bignum": "큰 숫자", "heavy": "묵직함"}
const GEN_NAMES := ["타격 불꽃 (작게)", "타격 불꽃 (크게)", "데미지 숫자", "치명타 숫자", "한 방 거대 숫자", "POWER UP", "POWER UP (크게)", "마법진 파동", "화면 흔들림·섬광"]

func open() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	cfg.load("user://catalog.cfg")
	sound_keys = []
	for k in SOUND_KO: sound_keys.append(k)
	build_effects()
	build_ui()
	m.cam_shift = Vector2(-300.0 / 0.75, 0)
	reset_dummies()
	rebuild()

func build_effects() -> void:
	effects = []
	for i in GEN_NAMES.size():
		effects.append({"name": GEN_NAMES[i], "kind": "gen", "id": i, "job": "all", "tag": "공통"})
	for j in JOBS_ORDER:
		effects.append({"name": KO_JOB[j] + " 기본 공격", "kind": "attack", "job": j, "tag": "공격"})
	for j in JOBS_ORDER:
		for i in 6:
			var nm: String = str(m.JOBS[j].skills[i][0]) if i < 4 else str(m.ADV[j][i - 4][0])
			effects.append({"name": m.L(nm), "kind": "skill", "job": j, "idx": i, "tag": "기술" if i < 4 else "궁극", "key": "%s:%d" % [j, i]})
	for i in effects.size(): effects[i]["n"] = i + 1

func mk_btn(t: String, cb: Callable, w := 0.0, fs := 15) -> Button:
	var b := Button.new()
	b.text = t
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size", fs)
	if w > 0.0: b.custom_minimum_size = Vector2(w, 30)
	b.pressed.connect(cb)
	return b

func panel(pos: Vector2, sz: Vector2, col: Color) -> PanelContainer:
	var p := PanelContainer.new()
	p.position = pos
	p.size = sz
	p.custom_minimum_size = sz
	var sb := StyleBoxFlat.new()
	sb.bg_color = col
	sb.border_color = Color(0.3, 0.38, 0.5)
	sb.set_border_width_all(2)
	sb.set_content_margin_all(10)
	p.add_theme_stylebox_override("panel", sb)
	return p

func build_ui() -> void:
	var left := panel(Vector2(0, 0), Vector2(700, 720), Color(0.07, 0.08, 0.12, 0.97))
	add_child(left)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 8)
	left.add_child(vb)
	var head := HBoxContainer.new()
	head.add_theme_constant_override("separation", 6)
	vb.add_child(head)
	var t := Label.new()
	t.text = "번호표·이펙트 확인"
	t.add_theme_font_size_override("font_size", 22)
	t.add_theme_color_override("font_color", Color(0.8, 0.9, 1.0))
	head.add_child(t)
	for md in [["skill", "스킬 확인"], ["effect", "이펙트 번호표"], ["sound", "사운드 번호표"]]:
		var b := mk_btn(md[1], set_mode.bind(md[0]), 0.0, 15)
		tab_btns[md[0]] = b
		head.add_child(b)
	var sp := Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(sp)
	head.add_child(mk_btn("닫기", close_catalog, 56))
	search = LineEdit.new()
	search.placeholder_text = "번호 / 이름 검색"
	search.text_changed.connect(func(_s): rebuild())
	vb.add_child(search)
	scroll = ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.custom_minimum_size = Vector2(670, 560)
	vb.add_child(scroll)
	content = VBoxContainer.new()
	content.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	content.add_theme_constant_override("separation", 6)
	scroll.add_child(content)
	# preview controls (the live game world is visible on the right)
	var rp := panel(Vector2(715, 470), Vector2(555, 240), Color(0.07, 0.08, 0.12, 0.9))
	add_child(rp)
	var rv := VBoxContainer.new()
	rv.add_theme_constant_override("separation", 6)
	rp.add_child(rv)
	title_lbl = Label.new()
	title_lbl.text = "항목을 누르면 위 화면에서 재생돼요"
	title_lbl.add_theme_font_size_override("font_size", 18)
	rv.add_child(title_lbl)
	info_lbl = Label.new()
	info_lbl.add_theme_font_size_override("font_size", 13)
	info_lbl.add_theme_color_override("font_color", Color(0.7, 0.75, 0.85))
	rv.add_child(info_lbl)
	var sr := HBoxContainer.new()
	sr.add_theme_constant_override("separation", 6)
	rv.add_child(sr)
	var l1 := Label.new()
	l1.text = "속도"
	sr.add_child(l1)
	for sv in [1.0, 0.5, 0.25]:
		var b := mk_btn("%s×" % str(sv), set_speed.bind(sv), 52)
		speed_btns.append([sv, b])
		sr.add_child(b)
	var l2 := Label.new()
	l2.text = "   배율"
	sr.add_child(l2)
	for zv in [0.5, 1.0, 1.5]:
		var b := mk_btn("%s×" % str(zv), set_zoom.bind(zv), 52)
		zoom_btns.append([zv, b])
		sr.add_child(b)
	sr.add_child(mk_btn("다시 재생", replay, 90))
	var nr := HBoxContainer.new()
	nr.add_theme_constant_override("separation", 6)
	rv.add_child(nr)
	var l3 := Label.new()
	l3.text = "번호로 보기"
	nr.add_child(l3)
	num_edit = LineEdit.new()
	num_edit.placeholder_text = "예: 12"
	num_edit.custom_minimum_size = Vector2(90, 0)
	num_edit.text_submitted.connect(func(_s): play_number())
	nr.add_child(num_edit)
	nr.add_child(mk_btn("재생", play_number, 60))
	var rr := HBoxContainer.new()
	rr.add_theme_constant_override("separation", 6)
	rv.add_child(rr)
	var l4 := Label.new()
	l4.text = "맞는 번호"
	rr.add_child(l4)
	right_edit = LineEdit.new()
	right_edit.placeholder_text = "번호 / 없음"
	right_edit.custom_minimum_size = Vector2(110, 0)
	right_edit.text_changed.connect(func(_s): save_note())
	rr.add_child(right_edit)
	memo_edit = LineEdit.new()
	memo_edit.placeholder_text = "메모 (자동 저장)"
	memo_edit.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	memo_edit.text_changed.connect(func(_s): save_note())
	rv.add_child(memo_edit)
	refresh_toggles()

func refresh_toggles() -> void:
	for k in tab_btns: tab_btns[k].modulate = Color(0.6, 0.85, 1.0) if k == mode else Color.WHITE
	for sb in speed_btns: sb[1].modulate = Color(0.6, 0.85, 1.0) if is_equal_approx(sb[0], speed) else Color.WHITE
	for zb in zoom_btns: zb[1].modulate = Color(0.6, 0.85, 1.0) if is_equal_approx(zb[0], zoom_mul) else Color.WHITE

func set_mode(md: String) -> void:
	mode = md
	refresh_toggles()
	rebuild()

func set_speed(v: float) -> void:
	speed = v
	Fx.base_speed = v
	Engine.time_scale = v
	refresh_toggles()

func set_zoom(v: float) -> void:
	zoom_mul = v
	m.cam_shift = Vector2(-300.0 / (0.75 * v), 0)
	refresh_toggles()

func close_catalog() -> void:
	Fx.base_speed = 1.0
	Engine.time_scale = 1.0
	m.get_tree().reload_current_scene()

func _process(_d: float) -> void:
	if m == null: return
	m.timer = 99999.0
	m.player_hp = m.player_max
	m.lantern_hp = m.lantern_max
	m.cam.zoom = Vector2.ONE * (0.75 * zoom_mul)

# ---------------------------------------------------------------- lists
func clear_content() -> void:
	for c in content.get_children(): c.queue_free()

func match_q(n: int, nm: String) -> bool:
	var q := search.text.strip_edges()
	if q == "": return true
	return str(n) == q or nm.contains(q)

func rebuild() -> void:
	if content == null: return
	var sv := scroll.scroll_vertical
	clear_content()
	scroll.set_deferred("scroll_vertical", sv)
	match mode:
		"sound": build_sounds()
		"effect": build_effects_grid()
		"skill": build_skills()

func grid(cols := 5) -> GridContainer:
	var g := GridContainer.new()
	g.columns = cols
	g.add_theme_constant_override("h_separation", 6)
	g.add_theme_constant_override("v_separation", 6)
	content.add_child(g)
	return g

func build_sounds() -> void:
	var l := Label.new()
	l.text = "%d개 · 누르면 소리가 나요" % sound_keys.size()
	content.add_child(l)
	var g := grid(4)
	for i in sound_keys.size():
		var k: String = sound_keys[i]
		var nm: String = SOUND_KO[k]
		if not match_q(i + 1, nm + k): continue
		var dur := 0.0
		if m.sounds.has(k): dur = m.sounds[k].get_length()
		var b := mk_btn("%d번  %s\n%s · %.2f초" % [i + 1, nm, k, dur], play_sound.bind(i), 160, 14)
		b.custom_minimum_size = Vector2(160, 58)
		g.add_child(b)

func build_effects_grid() -> void:
	var l := Label.new()
	l.text = "%d개 · 누르면 오른쪽 화면에서 실제 크기로 재생돼요" % effects.size()
	content.add_child(l)
	var g := grid(4)
	for e in effects:
		var nm: String = e.name
		if not match_q(e.n, nm): continue
		var jl: String = "" if e.job == "all" else KO_JOB[e.job] + " · "
		var b := mk_btn("%d번  %s\n%s%s" % [e.n, nm, jl, e.tag], play_effect.bind(e.n - 1), 160, 14)
		b.custom_minimum_size = Vector2(160, 58)
		g.add_child(b)

func skill_state(key: String) -> int:
	return int(cfg.get_value("skill", key + ":ok", 0))

func build_skills() -> void:
	var fr := HBoxContainer.new()
	fr.add_theme_constant_override("separation", 5)
	content.add_child(fr)
	var cnt := {"all": 0, "0": 0, "1": 0, "2": 0}
	for e in effects:
		if e.kind == "skill":
			cnt["all"] += 1
			cnt[str(skill_state(e.key))] += 1
	for jf in [["all", "전체"], ["monk", "무도가"], ["knight", "기사"], ["ranger", "궁수"], ["cleric", "성직자"], ["wizard", "마법사"]]:
		var b := mk_btn(jf[1], func():
			job_filter = jf[0]
			rebuild(), 0.0, 14)
		if job_filter == jf[0]: b.modulate = Color(0.6, 0.85, 1.0)
		fr.add_child(b)
	var fr2 := HBoxContainer.new()
	fr2.add_theme_constant_override("separation", 5)
	content.add_child(fr2)
	for sf in [["all", "전체 %d" % cnt["all"]], ["0", "미확인 %d" % cnt["0"]], ["2", "틀림 %d" % cnt["2"]], ["1", "맞음 %d" % cnt["1"]]]:
		var b := mk_btn(sf[1], func():
			status_filter = sf[0]
			rebuild(), 0.0, 14)
		if status_filter == sf[0]: b.modulate = Color(0.6, 0.85, 1.0)
		fr2.add_child(b)
	for e in effects:
		if e.kind != "skill": continue
		if job_filter != "all" and e.job != job_filter: continue
		var st := skill_state(e.key)
		if status_filter != "all" and str(st) != status_filter: continue
		if not match_q(e.n, e.name): continue
		var row := PanelContainer.new()
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(0.16, 0.2, 0.3) if e.key == sel_key else Color(0.11, 0.13, 0.19)
		sb.set_content_margin_all(6)
		row.add_theme_stylebox_override("panel", sb)
		var h := HBoxContainer.new()
		h.add_theme_constant_override("separation", 8)
		row.add_child(h)
		var nb := Button.new()
		nb.flat = true
		nb.focus_mode = Control.FOCUS_NONE
		nb.alignment = HORIZONTAL_ALIGNMENT_LEFT
		nb.text = "%s · %s · %s" % [KO_JOB[e.job], e.name, e.tag]
		nb.custom_minimum_size = Vector2(300, 28)
		nb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		nb.add_theme_font_size_override("font_size", 15)
		nb.pressed.connect(select_skill.bind(e.n - 1))
		h.add_child(nb)
		var tg := Label.new()
		tg.text = ["미확인", "맞음", "틀림"][st]
		tg.custom_minimum_size = Vector2(52, 0)
		tg.add_theme_color_override("font_color", [Color(0.7, 0.7, 0.75), Color(0.5, 1.0, 0.6), Color(1.0, 0.5, 0.5)][st])
		h.add_child(tg)
		var nl := Label.new()
		nl.text = "%d번" % e.n
		nl.custom_minimum_size = Vector2(44, 0)
		h.add_child(nl)
		h.add_child(mk_btn("맞음", set_state.bind(e.key, 1), 52, 14))
		h.add_child(mk_btn("틀림", set_state.bind(e.key, 2), 52, 14))
		content.add_child(row)

func set_state(key: String, st: int) -> void:
	var cur_st := skill_state(key)
	cfg.set_value("skill", key + ":ok", 0 if cur_st == st else st)
	cfg.save("user://catalog.cfg")
	rebuild()

func select_skill(i: int) -> void:
	sel_key = str(effects[i].key)
	right_edit.text = str(cfg.get_value("skill", sel_key + ":right", ""))
	memo_edit.text = str(cfg.get_value("skill", sel_key + ":memo", ""))
	play_effect(i)
	rebuild()

func save_note() -> void:
	if sel_key == "": return
	cfg.set_value("skill", sel_key + ":right", right_edit.text)
	cfg.set_value("skill", sel_key + ":memo", memo_edit.text)
	cfg.save("user://catalog.cfg")

# ---------------------------------------------------------------- playback
func play_sound(i: int) -> void:
	var k: String = sound_keys[i]
	title_lbl.text = "소리 %d번 · %s" % [i + 1, SOUND_KO[k]]
	info_lbl.text = "%s · %.2f초" % [k, m.sounds[k].get_length() if m.sounds.has(k) else 0.0]
	m.sfx(k, 0.0, 1.0)

func play_number() -> void:
	var n := int(num_edit.text)
	if n >= 1 and n <= effects.size(): play_effect(n - 1)

func replay() -> void:
	if cur >= 0: play_effect(cur)

func reset_dummies() -> void:
	for e in m.enemies:
		if is_instance_valid(e): e.queue_free()
	m.enemies.clear()
	m.facing = Vector2.RIGHT
	m.face_x = 1.0
	var spots := [Vector2(150, -90), Vector2(150, 0), Vector2(150, 90), Vector2(260, -50), Vector2(260, 50), Vector2(-150, -40), Vector2(-150, 60)]
	for sp in spots:
		m.spawn_enemy()
		var e = m.enemies[m.enemies.size() - 1]
		e.position = m.player_pos + sp
		e.speed = 0.0
		e.max_hp = 99999999
		e.hp = 99999999

func play_effect(i: int) -> void:
	if i < 0 or i >= effects.size(): return
	cur = i
	var e: Dictionary = effects[i]
	title_lbl.text = "%d번 · %s" % [e.n, e.name]
	info_lbl.text = "%s%s · 속도 %s× 배율 %s×" % ["" if e.job == "all" else KO_JOB[e.job] + " · ", e.tag, str(speed), str(zoom_mul)]
	reset_dummies()
	m.rings.clear()
	m.slashes.clear()
	m.cds = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
	m.level = 40
	m.skill_lv = [11, 11, 11, 11, 11, 11]
	m.player_pos = Vector2(1180, 720)
	if e.job != "all" and e.job != m.job:
		m.job = e.job
		Fx.hero_elem = m.ELEM[e.job]
	var col: Color = m.JOBS[m.job].col
	var pp: Vector2 = m.player_pos
	match e.kind:
		"gen":
			match int(e.id):
				0: Fx.sparks(m, pp + Vector2(150, 0), Vector2.RIGHT, false)
				1: Fx.sparks(m, pp + Vector2(150, 0), Vector2.RIGHT, true)
				2: Fx.damage_number(m, pp + Vector2(150, 0), 230, false)
				3: Fx.damage_number(m, pp + Vector2(150, 0), 1830, true)
				4: Fx.damage_number(m, pp + Vector2(150, 0), 107000, true)
				5: m.power_up_fx("", col)
				6: m.power_up_fx("", col, true)
				7:
					for r in 3: m.add_ring(pp, col, 160.0 + 90.0 * r, 0.5 + 0.1 * r)
				8:
					m.shake = 16.0
					m.flash_t = 0.2
					m.cam_punch = 0.06
		"attack":
			m.atk_cd = 0.0
			m.attack()
		"skill":
			var idx: int = e.idx
			if idx < 4:
				Fx.skill_boost = 3.0
				Fx.skill_t = 2.5
				m.cast(m.job, idx)
			else:
				m.use_adv(idx - 4)
