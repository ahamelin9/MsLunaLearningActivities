// Tile on the Kit page (DES-7a): the five tints, and pressed. The pictures are
// stand-ins; the Play Shelf's drawings are the library's own
// (games/shared/GamePicture, DES-21). A game's tile carries its skill tag and
// its time (DES-33, PRG-6), "N min" in a narrow tile (DES-32a, BUG-37).

import { Specimen, Specimens } from '@/dev/KitPage/Specimen';
import { Icon } from '../Icon/Icon';
import { Tile } from './Tile';

const GAMES = [
  { name: 'The Letter Jar', icon: 'book', tint: 1 },
  { name: 'Bubble Sounds', icon: 'ear', tint: 2 },
  { name: 'Letter Cookies', icon: 'star', tint: 3 },
  { name: 'Muddled Cards', icon: 'dice', tint: 4 },
  { name: 'Treasure Path', icon: 'sparkle', tint: 5 },
] as const;

export default function TileKit() {
  return (
    <>
      <Specimens title="Tints 1–5">
        {GAMES.map(g => (
          <Specimen key={g.tint} label={`tint ${g.tint}`} wide>
            <Tile name={g.name} tint={g.tint} picture={<Icon name={g.icon} size={32} />} style={{ flex: 1 }} />
          </Specimen>
        ))}
      </Specimens>
      <Specimens title="States">
        <Specimen label="idle" wide>
          <Tile name="Story Corner" picture={<Icon name="book" size={32} />} style={{ flex: 1 }} />
        </Specimen>
        <Specimen label="pressed" wide>
          <Tile name="Story Corner" picture={<Icon name="book" size={32} />} data-state="pressed" style={{ flex: 1 }} />
        </Specimen>
      </Specimens>
      <Specimens title="with a time: a game's &quot;about N min&quot; (PRG-6)">
        <Specimen label="minutes={4}" wide>
          <Tile name="Bubble Sounds" tint={2} minutes={4} picture={<Icon name="ear" size={32} />} style={{ flex: 1 }} />
        </Specimen>
        <Specimen label="no minutes: none" wide>
          <Tile name="Bubble Sounds" tint={2} picture={<Icon name="ear" size={32} />} style={{ flex: 1 }} />
        </Specimen>
        <Specimen label="on a phone, a Play Shelf tile's width: &quot;3 min&quot;, the &quot;about&quot; still read out (DES-32a)">
          {/* index.html marks the whole page on a real phone; here one wrapper stands in */}
          <div data-device="phone" style={{ width: 'calc(var(--space-16) * 2.5)' }}>
            <Tile name="Bubble Sounds" tint={2} minutes={3} picture={<Icon name="ear" size={32} />} data-shot="kit-phone-tile" />
          </div>
        </Specimen>
        <Specimen label="an iPad mini's Play Shelf tile, not a phone: too narrow for &quot;about&quot;, so &quot;13 min&quot;, still read out (BUG-37)">
          <div style={{ width: 'calc(var(--space-16) * 2.5)' }}>
            <Tile name="Treasure Path" tint={5} minutes={13} picture={<Icon name="sparkle" size={32} />} data-shot="kit-mini-tile" />
          </div>
        </Specimen>
      </Specimens>
      <Specimens title="with a tag: the game's skill, a label under its name (DES-33)">
        <Specimen label="tag and minutes" wide>
          <Tile name="Letter Cookies" tint={3} tag="Big and little letters" minutes={5} picture={<Icon name="star" size={32} />} style={{ flex: 1 }} data-shot="kit-tag-tile" />
        </Specimen>
        <Specimen label="no tag: none" wide>
          <Tile name="Letter Cookies" tint={3} minutes={5} picture={<Icon name="star" size={32} />} style={{ flex: 1 }} />
        </Specimen>
        <Specimen label="on a phone, a Play Shelf tile's width: the tag wraps">
          <div data-device="phone" style={{ width: 'calc(var(--space-16) * 2.5)' }}>
            <Tile name="Letter Cookies" tint={3} tag="Big and little letters" minutes={5} picture={<Icon name="star" size={32} />} data-shot="kit-phone-tag-tile" />
          </div>
        </Specimen>
      </Specimens>
      <Specimens title="with an area, a description and a focus: a game's, on the Play Shelf (GAME-15)">
        <Specimen label="area, skill, description, the grade's focus and minutes, at a shelf tile's width">
          <div style={{ width: 'calc(var(--space-16) * 4)' }}>
            <Tile
              name="Letter Cookies"
              tint={3}
              area="Letters"
              tag="Big and little letters"
              description="Luna asks for a letter, and students feed her the cookie that has it. Each plate holds four cookies, with uppercase and lowercase letters mixed together."
              focus="Focuses on all 26 letters, found by name in uppercase or lowercase, or by sound."
              minutes={5}
              picture={<Icon name="star" size={32} />}
              data-shot="kit-about-tile"
            />
          </div>
        </Specimen>
      </Specimens>
      <Specimens title="a pick-one set: the picked one is aria-pressed (DES-9c)">
        {(['Kindergarten', '1st Grade', '2nd Grade'] as const).map((name, i) => (
          <Specimen key={name} label={i === 1 ? 'picked' : 'not picked'} wide>
            <Tile name={name} tint={(i + 1) as 1 | 2 | 3} picture={<Icon name="star" size={32} />} aria-pressed={i === 1} style={{ flex: 1 }} />
          </Specimen>
        ))}
      </Specimens>
      <Specimens title="a pick-many set: picked, not picked, and disabled once it's full (CUR-9, this week's words)">
        <Specimen label="picked" wide>
          <Tile name="cat" picture={<Icon name="star" size={32} />} aria-pressed style={{ flex: 1 }} data-set="many" />
        </Specimen>
        <Specimen label="not picked" wide>
          <Tile name="sun" tint={3} picture={<Icon name="sun" size={32} />} aria-pressed={false} style={{ flex: 1 }} data-set="many" />
        </Specimen>
        <Specimen label="disabled (the set is full)" wide>
          <Tile name="ship" tint={4} picture={<Icon name="sparkle" size={32} />} aria-pressed={false} disabled style={{ flex: 1 }} data-set="many" />
        </Specimen>
      </Specimens>
    </>
  );
}
