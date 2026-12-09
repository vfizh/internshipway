# DESIGN.md — Internshipway

## Concept
Situs pencari + pelacak magang untuk mahasiswa Indonesia. Dua fungsi: (1) cari peluang magang dengan filter, (2) lacak lamaran dari rencana sampai hasil. Statis, tanpa backend, data tersimpan di localStorage.

## Aesthetic family
**Editorial brutalist** — halaman depan koran/majalah Indonesia bertemu poster Swiss. Tebal, padat, tegas.

## References
1. Halaman depan Kompas / sampul majalah Tempo (hierarki headline, garis tebal, merah sebagai aksen tunggal)
2. Poster brutalist Swiss (huruf raksasa, grid keras, bayangan offset)
3. Motif tenun/songket sebagai pita tipis (heritage touch, bukan dekorasi penuh)

## Colors (hex)
- Ink: `#0A0A0A`
- Paper: `#FFFFFF`
- Ash (latar sekunder): `#EDEDED`
- Red (satu-satunya aksen): `#E10600`
- Red dark (hover/pressed): `#A80400`

## Typography
- Display: **Bricolage Grotesque** 800, ukuran `clamp(64px, 14vw, 200px)`, line-height 0.86, letter-spacing -0.04em
- Body: **Plus Jakarta Sans** 400/600, 16px / 1.55
- Label: **JetBrains Mono** 500, 12px, uppercase, letter-spacing 0.08em
- Kontras: judul 800 vs body 400, rasio ukuran minimal 8:1

## Shape & depth
- Radius: 0px untuk kartu dan tombol; 999px hanya untuk chip filter
- Border: 3px solid Ink
- Shadow elemen putih: hard offset `6px 6px 0 #0A0A0A`; hover geser ke `2px 2px 0` (efek ditekan)
- Spacing: kelipatan 8px; gutter grid 24px

## Motif
Pita tenun 12px di atas header dan footer: pola zig-zag merah-hitam-putih dari CSS gradient.

## Do Not Use
- Hijau, tosca/teal, ungu, gradien apa pun
- Inter, Roboto, Open Sans, Lato, font sistem
- Tiga kartu sama rata berjajar sebagai hero
- Radius seragam 8px, bayangan default Tailwind
- Ilustrasi stok, emoji sebagai ikon
