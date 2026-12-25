export function translateDynamic(s) {
  let m;
  if ((m = s.match(/^Data (.+) berhasil diperbarui\.$/))) return `Updated ${m[1]}.`;
  if ((m = s.match(/^Data (.+) berhasil ditambahkan\.$/))) return `Added ${m[1]}.`;
  if ((m = s.match(/^Data (.+) dihapus\.$/))) return `Deleted ${m[1]}.`;
  if ((m = s.match(/^Mengubah data (.+)\.$/))) return `Editing ${m[1]}.`;
  if ((m = s.match(/^Jabatan (.+) sudah terisi\. Satu jabatan hanya untuk satu orang\.$/))) return `The position ${m[1]} is already filled. Each position can only be held by one person.`;
  if ((m = s.match(/^Anda sudah meminjam (\d+) buku\. Maksimal (\d+) buku!$/))) return `You have borrowed ${m[1]} books. The limit is ${m[2]}!`;
  if ((m = s.match(/^(.+) dipinjam (\d+) hari\. Coba majukan harinya\.$/))) return `Borrowed ${m[1]} for ${m[2]} days. Try advancing the day.`;
  if ((m = s.match(/^Maksimal perpanjangan sudah (\d+) kali\.$/))) return `The maximum of ${m[1]} renewals has been reached.`;
  if ((m = s.match(/^(.+) diperpanjang (\d+) hari, perpanjangan ke-(\d+) dari (\d+)\.$/))) return `Renewed ${m[1]} for ${m[2]} days, renewal ${m[3]} of ${m[4]}.`;
  if ((m = s.match(/^(.+) kembali ke rak\. Denda (.+)\.$/))) return `${m[1]} returned to the shelf. Fine: ${m[2]}.`;
  if ((m = s.match(/^(.+) kembali tepat waktu, tanpa denda\.$/))) return `${m[1]} returned on time, with no fine.`;
  return s;
}
