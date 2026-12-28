"""Attach the season 5 screenshots from league-input, then rebuild the site."""
from pathlib import Path
import subprocess
import sys
import shutil
from PIL import Image
import re

root = Path(__file__).resolve().parents[1]
source = root / 'league-input'
groups = {
    'setup': [('13-58', 'squads', 'Конфигурация трёх отрядов и кнопка подтверждения')],
    'calendar': [('10-28', 'schedule', 'Расписание зоны 8 по московскому времени')],
    'matches': [('10-29', 'bracket', 'Выбывание. Переключатель группы справа'),
                ('10-29 (2)', 'finals', 'Апофеоз. Сетка восьми лучших')],
    'missions': [('10-29 (3)', 'tasks', 'Миссии лиги и прогресс выполнения')],
    'shop': [('10-29 (4)', 'top', 'Первая часть магазина'),
             ('10-30', 'bottom', 'Кристаллы огня и ускорения')],
    'rewards': [('10-27 (2)', 'personal', 'Личные награды сезона 5'),
                ('10-27 (3)', 'state', 'Награды государства')],
    'rules': [('10-30 (2)', 'intro', 'Условия участия'),
              ('10-30 (3)', 'qualifier', 'Регистрация и отбор'),
              ('10-31', 'knockout', 'Правила выбывания'),
              ('10-31 (2)', 'predictions', 'Прогнозы и награды государства')]
}
page = root / 'content/guides/events/icefire-league.html'
text = page.read_text('utf8')
count = 0
for group, shots in groups.items():
    marker = '<!--league:' + group + '-->'
    gallery = []
    for stamp, name, caption in shots:
        image = source / ('photo_2026-12-28_15-' + stamp + '.webp')
        if not image.is_file():
            image = image.with_suffix('.jpg')
        target = root / ('assets/guides/icefire-league/' + name + image.suffix)
        if image.is_file():
            target.parent.mkdir(exist_ok=True, parents=True)
            shutil.copyfile(image, target)
        if target.is_file():
            url = '../../' + target.relative_to(root).as_posix()
            with Image.open(target) as im:
                width, height = im.size
            gallery.append(f'<figure><a href="{url}"><img width="{width}" height="{height}" loading="lazy" src="{url}" alt="{caption}"></a><figcaption>{caption}</figcaption></figure>')
            count += 1
    if gallery:
        end = '<!--end:' + group + '-->'
        html = marker + '<div class="iw-gallery">' + ''.join(gallery) + '</div>' + end
        text = re.sub(re.escape(marker) + '(?:.*?' + re.escape(end) + ')?', lambda _: html, text, flags=re.S)
if not count:
    sys.exit('No matching JPG or WebP files in league-input')
page.write_text(text, encoding='utf8')
for script in ('build.py', 'check_site.py'):
    subprocess.run([sys.executable, 'scripts/' + script], cwd=root, check=True)
print('Screenshots:', count)
