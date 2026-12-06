# Vidéo Pingo « duels » en derja (31 s)

- `pingo-duels-derja.mp4` : 1080×1920, 30 i/s, H.264 + AAC — pour le groupe de classe, les statuts, TikTok, Reels.
- `pingo-duels-derja-cover.jpg` : image de couverture.

Contenu : duels avec mise en gemmes, Pingo IA, coffre du jour, jokers et boost XP.
Voix off en derja tunisienne (ElevenLabs, voix « Adel »), sous-titres en arabe synchronisés mot à mot,
musique et bruitages synthétisés (`music.py`), animation HTML (`ad.html`), police Cairo (licence OFL, `cairo-LICENSE`).
Les captures de l'app utilisent des données de démonstration et des prénoms fictifs.

## Régénérer

```bash
cd src
node frames.cjs                                   # 930 images → frames/
python3 music.py voice.mp3 mix.wav                # musique + bruitages mixés sous la voix
ffmpeg -framerate 30 -i frames/f%04d.jpg -i mix.wav -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart ../pingo-duels-derja.mp4
```
