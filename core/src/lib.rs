use wasm_bindgen::prelude::*;

#[wasm_bindgen]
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn identical_text() {
        assert_eq!(similarity("Reserve Book", "Reserve Book"), 100.0);
    }

    #[test]
    fn different_case() {
        assert_eq!(similarity("BOOK", "book"), 100.0);
    }

    #[test]
    fn completely_different() {
        assert_eq!(similarity("abc", "xyz"), 0.0);
    }

    #[test]
    fn partial_match() {
        let score = similarity("book", "books");
        assert!((score - 80.0).abs() < 0.001);
    }

    #[test]
    fn empty_text() {
        assert_eq!(similarity("", ""), 100.0);
    }
}
