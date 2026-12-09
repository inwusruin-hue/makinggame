extends SceneTree
var m
var f := 0
func _process(_d: float) -> bool:
	f += 1
	if f == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("knight")
		m.level = 100
		m.gold = 1000000
		m.start_night()
		for i in m.armory().size(): m.buy_armory(i)
		for i in 5: m.inv.append("potion")
		m.inv.append("bomb")
	if f == 6:
		root.get_texture().get_image().save_png("/tmp/g_field.png")
		m.toggle_equip()
	if f == 10:
		root.get_texture().get_image().save_png("/tmp/g_equip.png")
		m.toggle_equip()
		m.toggle_shop()
		m.shop_tab = 5
		m.build_shop()
	if f == 14:
		root.get_texture().get_image().save_png("/tmp/g_shop.png")
		print("gear ", m.gear.size(), " bag ", m.bag.size())
		quit()
	return false
