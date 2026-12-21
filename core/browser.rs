
pub fn similarity(first: &str, second: &str) -> f64 {
    let a: Vec<char> = first.to_lowercase().chars().collect();
    let b: Vec<char> = second.to_lowercase().chars().collect();

    let m = a.len();
    let n = b.len();

    if m == 0 && n == 0 {
        return 100.0;
    }

    let mut previous: Vec<usize> = (0..=n).collect();
    let mut current = vec![0; n + 1];

    for i in 1..=m {
        current[0] = i;

        for j in 1..=n {
            let cost = if a[i - 1] == b[j - 1] { 0 } else { 1 };

            current[j] = (previous[j] + 1)
                .min(current[j - 1] + 1)
                .min(previous[j - 1] + cost);
        }

        std::mem::swap(&mut previous, &mut current);
    }

    let distance = previous[n];
    let max_length = m.max(n);

    (1.0 - distance as f64 / max_length as f64) * 100.0
}

static mut BUFFER:[u8;2048]=[0;2048];
#[unsafe(no_mangle)] pub extern "C" fn buffer()->*mut u8 { (&raw mut BUFFER).cast() }
#[unsafe(no_mangle)] pub extern "C" fn score(a:usize,b:usize)->f64 {
 if a>1024 || b>1024 {return -1.0}
 let bytes=unsafe{std::slice::from_raw_parts(buffer(),a+b)};
 match (std::str::from_utf8(&bytes[..a]),std::str::from_utf8(&bytes[a..])){
 (Ok(x),Ok(y))=>similarity(x,y),_=>-1.0}
}
