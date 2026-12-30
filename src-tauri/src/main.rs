// Keeps a console window from opening next to the game on Windows
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    isocity_plus_lib::run()
}
