fn main() { if let Ok(d) = vantage_free_lib::debug_device() { println!("SERIAL=[{}]", d.serial); } }
