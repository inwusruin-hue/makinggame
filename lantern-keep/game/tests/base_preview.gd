extends SceneTree
func _init():
	var src := "extends Node2D\nfunc _draw():\n\tFx.player_draw = true\n\tFx.base_skin = true\n\tvar views := [[0.0,1.0],[0.0,0.6],[1.0,0.0],[0.0,-0.6],[0.0,-1.0]]\n\tfor i in views.size():\n\t\tFx.face_vy = views[i][1]\n\t\tFx.hero_moving = false\n\t\tFx.draw_hero(self, Vector2(80 + i * 140, 90), views[i][0] if views[i][0] != 0.0 else 1.0, 'knight')\n\t\tFx.hero_moving = true\n\t\tFx.walk_override = float(i) * 0.12\n\t\tFx.draw_hero(self, Vector2(80 + i * 140, 250), views[i][0] if views[i][0] != 0.0 else 1.0, 'knight')\n\tFx.face_vy = 0.0\n\tFx.hero_moving = true\n\tfor k in 6:\n\t\tFx.walk_override = float(k) / 6.0 * TAU / 13.0\n\t\tFx.draw_hero(self, Vector2(80 + k * 110, 410), -1.0, 'knight')\n"
	var sc := GDScript.new(); sc.source_code = src; sc.reload()
	var vp := SubViewport.new(); vp.size = Vector2i(780, 500); vp.transparent_bg = false; vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var bg := ColorRect.new(); bg.color = Color(0.25, 0.4, 0.28); bg.size = Vector2(780, 500); vp.add_child(bg)
	var n := Node2D.new(); n.set_script(sc); vp.add_child(n)
	root.add_child(vp)
	await process_frame; await process_frame; await process_frame
	vp.get_texture().get_image().save_png("/tmp/base_preview.png")
	quit()
