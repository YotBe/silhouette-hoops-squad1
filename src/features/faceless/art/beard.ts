import { both, mix, Pen, tint } from './pen';

export interface BeardContext {
  pen: Pen;
  c: string;
  skin: string;
}

type BeardStyle = (b: BeardContext) => void;

/** Full-coverage beard that hugs the jaw. */
const JAW =
  'M138 170C140 208 154 233 171 247C182 256 192 258 200 258C208 258 218 256 229 247C246 233 260 208 262 170C257 188 250 199 240 205C230 203 219 196 200 196C181 196 170 203 160 205C150 199 143 188 138 170Z';

const LIPS = 'M184 214C192 211 208 211 216 214C210 220 190 220 184 214Z';

const lips = (b: BeardContext) => b.pen.ink(LIPS, mix(b.skin, '#7a2b22', 0.35), { opacity: 0.9 });

export const BEARD_STYLES = {
  none: () => undefined,

  stubble: b => {
    b.pen.ink(JAW, b.c, { opacity: 0.3 });
  },

  short: b => {
    b.pen.ink(JAW, mix(b.skin, b.c, 0.82));
    lips(b);
  },

  full: b => {
    b.pen.mass(
      'M135 164C134 214 149 244 168 261C180 271 190 274 200 274C210 274 220 271 232 261C251 244 266 214 265 164C259 186 252 196 240 202C230 200 219 193 200 193C181 193 170 200 160 202C148 196 141 186 135 164Z',
      b.c,
    );
    lips(b);
    b.pen.ink(both('M150 216C156 234 166 248 180 257'), tint(b.c, 0.3), { stroke: 3, opacity: 0.35 });
  },

  big: b => {
    b.pen.mass(
      'M133 156C122 212 130 268 156 300C172 318 188 324 200 324C212 324 228 318 244 300C270 268 278 212 267 156C261 184 253 194 240 200C230 198 219 190 200 190C181 190 170 198 160 200C147 194 139 184 133 156Z',
      b.c,
    );
    lips(b);
    b.pen.ink(both('M144 220C146 252 158 284 178 304'), tint(b.c, 0.3), { stroke: 4, opacity: 0.3 });
    b.pen.ink('M200 236C199 262 199 284 200 306', tint(b.c, 0.3), { stroke: 3, opacity: 0.25 });
  },

  long: b => {
    b.pen.mass(
      'M135 162C132 212 142 250 160 278C172 302 188 330 200 334C212 330 228 302 240 278C258 250 268 212 265 162C259 186 252 196 240 202C230 200 219 192 200 192C181 192 170 200 160 202C148 196 141 186 135 162Z',
      b.c,
    );
    lips(b);
    b.pen.ink('M178 246C182 272 190 298 198 316M222 246C218 272 210 298 202 316', tint(b.c, 0.3), { stroke: 3, opacity: 0.35 });
  },

  goatee: b => {
    b.pen.ink(
      'M171 206C178 197 190 195 200 196C210 195 222 197 229 206C234 218 233 232 227 243C219 256 210 258 200 258C190 258 181 256 173 243C167 232 166 218 171 206Z',
      b.c,
    );
    b.pen.ink('M181 209C188 206 212 206 219 209C222 215 222 221 218 226C209 231 191 231 182 226C178 221 178 215 181 209Z', b.skin);
  },

  chin: b => {
    b.pen.ink('M183 238C189 231 211 231 217 238C217 251 209 259 200 259C191 259 183 251 183 238Z', b.c);
  },

  soul: b => {
    b.pen.ink('M194 226L206 226L203 238L197 238Z', b.c);
  },

  moustache: b => {
    b.pen.ink('M170 210C176 197 191 193 200 199C209 193 224 197 230 210C221 207 210 205 200 207C190 205 179 207 170 210Z', b.c);
  },

  bigMoustache: b => {
    b.pen.ink('M161 218C165 196 188 188 200 197C212 188 235 196 239 218C226 210 211 208 200 211C189 208 174 210 161 218Z', b.c);
  },

  vandyke: b => {
    BEARD_STYLES.moustache(b);
    BEARD_STYLES.chin(b);
  },

  chinstrap: b => {
    b.pen.ink(
      'M138 160C139 208 154 233 171 247C182 256 192 258 200 258C208 258 218 256 229 247C246 233 261 208 262 160C258 200 242 224 225 236C215 243 208 245 200 245C192 245 185 243 175 236C158 224 142 200 138 160Z',
      b.c,
    );
  },

  strapGoatee: b => {
    BEARD_STYLES.chinstrap(b);
    BEARD_STYLES.goatee(b);
  },

  chops: b => {
    b.pen.ink(both('M138 146C137 196 146 218 166 230C166 210 156 190 150 158Z'), b.c);
    BEARD_STYLES.moustache(b);
  },

  sideburns: b => {
    b.pen.ink(both('M138 146C138 176 142 194 150 200C152 184 150 170 148 152Z'), b.c);
  },
} satisfies Record<string, BeardStyle>;

export type BeardStyleName = keyof typeof BEARD_STYLES;
