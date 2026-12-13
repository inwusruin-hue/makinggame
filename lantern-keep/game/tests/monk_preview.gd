extends SceneTree
func _init():
	var src := "extends Node2D\nfunc _draw():\n\tFx.player_draw = true\n\tFx.base_skin = true\n\tFx.hero_moving = false\n\tFx.face_vy = 0.0\n\tfor i in 5:\n\t\tFx.punch_prog = 0.1 + i * 0.2\n\t\tFx.atk_side = 0\n\t\tFx.draw_hero(self, Vector2(100 + i * 150, 120), 1.0, 'monk', false, 'punch')\n\tFx.punch_prog = 1.0\n"
	var sc := GDScript.new(); sc.source_code = src; sc.reload()
	var vp := SubViewport.new(); vp.size = Vector2i(780, 240); vp.transparent_bg = false; vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var bg := ColorRect.new(); bg.color = Color(0.25, 0.4, 0.28); bg.size = Vector2(780, 240); vp.add_child(bg)
	var n := Node2D.new(); n.set_script(sc); vp.add_child(n)
	root.add_child(vp)
	await process_frame; await process_frame; await process_frame
	vp.get_texture().get_image().save_png("/tmp/monk_preview.png")
	quit()
