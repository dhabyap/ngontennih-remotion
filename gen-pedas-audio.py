from gtts import gTTS
import os

# Indonesian voice
lang = 'id'

beats = [
    ('s01', 'Pedes sampai air mata tetep nambah nasi... Kenapa sih otak kita mau "disiksa" berkali-kali? Ternyata, pedas itu bukan rasa — tapi sinyal bahaya yang dibalas otak dengan hadiah kimia gratis.'),
    ('s02', 'Plot twist: Pedas itu BUKAN rasa. Rasa cuma lima: manis, asin, asam, pahit, umami. Pedas? Itu capsaicin nyamperin reseptor TRPV1 di lidah — yang tugasnya deteksi panas di atas 43 derajat. Otak terima sinyal: "Ei, ini kebakaran! Bahaya!" Padahal cuma cabai.'),
    ('s03', 'Otak terima sinyal "api" → mode panik ON → keluarin ENDORPHIN (penghilang sakit alami) + DOPAMINE (hormon kenikmatan). Kombinasi ini bikin lo merasa "high" ringan, happy, stress ilang. Efeknya mirip runner\'s high tapi versi makan. Gratis, legal, nggak perlu olahraga.'),
    ('s04', 'Tapi otak pintar. Semakin sering makan pedas, semakin TOLERAN saraf lo. Level 1 dulu udah nangis, sekarang level 10 baru "sedikit pedes". Otak butuh stimulasi LEBIH BESAR buat dapet dopamine yang sama. Itulah kenapa lo kepengen makin pedes — bukan ngegosipin, tapi biologi.'),
    ('s05', 'Bukan cuma kimia. Ada "benign masochism" — nikmatin rasa sakit yang aman, kaya nonton film horror tapi versi makan. Plus FOMO sosial: "Temenku level 15, aku kalah kalau level 5". Jadi identity: "Aku orangnya kuat pedas". Gabungin kimia otak + ego + sosial = ketagihan total.'),
    ('s06', 'Jadi ketagihan pedas = otak lo main-main kimia + ego. Aman kok selama tak terlalu berlebihan. Tapi kalau sampai gastritis... itu bukan ketagihan, itu udah problem. Level berapa lo? Comment di bawah!'),
]

output_dir = r'C:\Users\dhaby\ngontennih-bot\remotion\public\audio\pedas'
os.makedirs(output_dir, exist_ok=True)

for id, text in beats:
    output_file = os.path.join(output_dir, f'{id}.mp3')
    print(f'Generating {output_file}...')
    tts = gTTS(text=text, lang=lang, slow=False)
    tts.save(output_file)
    print(f'Done: {output_file}')

print('All audio files generated!')
