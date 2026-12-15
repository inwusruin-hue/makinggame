extends RefCounted
## A fixed logical canvas keeps the portrait and actions in view even with a full bag.
const Relic := preload("res://scripts/relic_icon.gd")
const GOLD := Color("ffd78d")
const LIGHT := Color("e2eeff")
const MINT := Color("82efd6")
const MUTED := Color("9db3cd")

static func clear_list(list: Control) -> void:
	for child in list.get_children():
		list.remove_child(child)
		child.queue_free()

static func skin(b: Button, selected: bool) -> void:
	for state in ["normal","hover","pressed","disabled"]:
		var box := StyleBoxFlat.new()
		var active: bool = selected or state in ["hover","pressed"]
		box.bg_color = Color("203c4c") if active else Color("142234")
		box.border_color = GOLD if selected else (MINT if active else Color("32455d"))
		box.set_corner_radius_all(6)
		box.set_border_width_all(2 if active else 1)
		b.add_theme_stylebox_override(state,box)
	b.add_theme_color_override("font_color",GOLD if selected else LIGHT)
	b.focus_mode = Control.FOCUS_NONE

static func label(parent: Control, r: Rect2, text: String, size: int, color: Color, centered := false) -> void:
	var l := Label.new()
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	l.add_theme_font_size_override("font_size",size)
	l.add_theme_color_override("font_color",color)
	l.clip_text = true
	l.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	if centered: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.position = r.position
	l.size = r.size
	l.text = text
	parent.add_child(l)

static func button(parent: Control, r: Rect2, text: String, callback: Callable, enabled := true, selected := false) -> Button:
	var b := Button.new()
	skin(b,selected)
	b.add_theme_font_size_override("font_size",15)
	b.clip_text = true
	b.position = r.position
	b.size = r.size
	b.text = text
	b.tooltip_text = text
	b.disabled = not enabled
	b.pressed.connect(callback)
	parent.add_child(b)
	return b

static func booth(c: Control, m) -> void:
	var p := Vector2(180,184)
	c.draw_circle(p,175,Color("101d2e"))
	for rad in [163,171]:
		c.draw_arc(p,rad,0,TAU,96,Color("364866"),2)
	for i in 32:
		var axis := Vector2.from_angle(i*TAU/32)
		c.draw_line(p+axis*160,p+axis*(174 if i%4==0 else 166),GOLD if i%4==0 else MUTED,2)
	m.hero_rig.paint(c,m,p,4.6,1.0,true)

static func build(m) -> void:
	clear_list(m.equip_list)
	var root := Control.new()
	root.custom_minimum_size = Vector2(1060,584)
	m.equip_list.add_child(root)
	var slot := str(m.equip_sel)
	var ko := Fx.lang == "ko"
	label(root,Rect2(10,0,550,42),"%s    /    %s    Lv.%d" % [m.L("Equipment (I)"),m.L(m.JOBS[m.job].name),m.level],23,GOLD)
	label(root,Rect2(624,0,296,42),"%s G" % Fx.fmt(m.gold),20,GOLD)
	button(root,Rect2(928,2,128,38),"닫기   [I]" if ko else "Close   [I]",m.toggle_equip)
	var fig := Control.new()
	fig.position = Vector2(110,64)
	fig.size = Vector2(376,420)
	fig.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	fig.draw.connect(booth.bind(fig,m))
	root.add_child(fig)
	for i in m.SLOT_ORDER.size():
		var key: String = m.SLOT_ORDER[i]
		var item: Dictionary = m.gear.get(key,{})
		var weapon := key == "Weapon"
		var worn := weapon or not item.is_empty()
		var plus: int = m.weapon_enh if weapon else int(item.get("enh",0))
		var b := button(root,Rect2(4+484*(i/4),58+116*(i%4),104,108),"",m.pick_slot.bind(key),true,key==slot)
		b.name = "Slot"+key
		b.tooltip_text = m.L(m.WEAPONS[m.job][m.weapon_lv]) if weapon else (m.gname(item) if worn else m.L(key))
		var icon := Relic.new()
		icon.setup(Relic.slot_index(key.to_lower(),m.job),mini(2,m.weapon_lv/2) if weapon else Relic.tier(item),plus,key==slot)
		icon.position = Vector2(52,42)
		icon.scale = Vector2.ONE * 1.125
		if not worn: icon.modulate = Color(0.68,0.78,0.86,0.34)
		b.add_child(icon)
		label(b,Rect2(1,79,102,25),m.L(key)+(" +%d"%plus if plus>0 else ""),14,GOLD if worn else MUTED,true)
	label(root,Rect2(108,475,380,30),m.L("ATK +%d    MAG +%d")%[m.atk_bonus,m.mag_bonus],17,MINT,true)
	label(root,Rect2(0,530,594,36),"%s    /    %s    /    %s" % [m.L(["Novice","Class Change","Promoted","Promoted 2","Promoted 3"][m.rank]),m.L(m.ULT_NAMES[m.job]),m.L("Unlocks at Lv %d")%m.ULT_LEVEL if m.level<m.ULT_LEVEL else "Lv.%d"%m.level],16,LIGHT,true)
	var g: Dictionary = m.gear.get(slot,{})
	var is_weapon := slot == "Weapon"
	var title: String = m.L(m.WEAPONS[m.job][m.weapon_lv]) if is_weapon else (m.gname(g) if not g.is_empty() else m.L("Nothing equipped here."))
	label(root,Rect2(622,54,430,35),m.L(slot)+"   /   "+title,19,GOLD)
	if is_weapon:
		label(root,Rect2(622,92,430,28),m.L("Weapon +%d: damage x%.2f")%[m.weapon_enh,1.0+0.05*m.weapon_enh],16,MINT)
		var w: int = m.weapon_enh_cost()
		var wb := button(root,Rect2(622,132,434,42),m.L("Enhance weapon +%d   (%dg)")%[m.weapon_enh+1,w],m.enhance_weapon,m.gold>=w and m.weapon_enh<5+2*m.level)
		wb.tooltip_text = m.L("Option: %s - %s")%[m.L(m.WOPT[m.weapon_opt()][0]),m.L(m.WOPT[m.weapon_opt()][1])]
	elif not g.is_empty():
		label(root,Rect2(622,92,430,28),m.L("ATK +%d    MAG +%d")%[g.atk,g.mag],16,MINT)
		var cost: int = m.gear_enh_cost(g)
		var n := int(g.get("enh",0))
		button(root,Rect2(622,132,212,42),m.L("Enhance +%d   (%dg)")%[n+1,cost],m.enhance_gear.bind(slot),m.gold>=cost and n<3+m.level)
		button(root,Rect2(842,132,214,42),m.L("Sell equipped  (+%dg)")%m.sell_price(g),m.sell_equipped.bind(slot))
	label(root,Rect2(622,188,430,30),m.L("In your bag (%d/%d):")%[m.bag.size(),m.BAG_CAP],17,LIGHT)
	var scroll := ScrollContainer.new()
	scroll.name = "Bag"
	scroll.position = Vector2(622,224)
	scroll.size = Vector2(434,288)
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	root.add_child(scroll)
	var rows := VBoxContainer.new()
	scroll.add_child(rows)
	for i in m.bag.size():
		var spare: Dictionary = m.bag[i]
		if not is_weapon and spare.slot!=slot: continue
		var row := Control.new()
		row.custom_minimum_size = Vector2(410,68)
		rows.add_child(row)
		var art := Relic.new()
		art.setup(Relic.slot_index(str(spare.slot).to_lower(),m.job),Relic.tier(spare),int(spare.get("enh",0)),false)
		art.position = Vector2(28,34)
		art.scale = Vector2.ONE*0.8
		row.add_child(art)
		var req := int(spare.get("req",1))
		label(row,Rect2(60,5,162,26),m.gname(spare),15,GOLD if spare.epic else LIGHT)
		label(row,Rect2(60,33,162,25),"Lv.%d   ATK %d   MAG %d"%[req,spare.atk,spare.mag],12,MUTED)
		var wear := button(row,Rect2(224,14,68,40),m.L("Equip") if req<=m.level else "Lv.%d"%req,m.equip_from_bag.bind(i),req<=m.level)
		var worn: Dictionary = m.gear.get(spare.slot,{})
		wear.tooltip_text = m.gname(spare)+"\n"+m.L("If you equip this: ATK %+d  MAG %+d")%[int(spare.atk)-int(worn.get("atk",0)),int(spare.mag)-int(worn.get("mag",0))]
		button(row,Rect2(298,14,112,40),m.L("Sell +%dg")%m.sell_price(spare),m.sell_bag.bind(i))
	if rows.get_child_count()==0:
		label(root,Rect2(622,240,430,30),m.L("(no spare pieces for this slot)"),15,MUTED)
	button(root,Rect2(622,526,212,44),m.L("Equip best items"),m.equip_best_pressed,not m.bag.is_empty())
	button(root,Rect2(842,526,214,44),m.L("Sell ALL bag items"),m.sell_all_bag,not m.bag.is_empty())
