// Where things live. Everything this tool writes goes under BUILD (repo/.build/uniforms, never in git).
import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
export const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BUILD = process.env.D3_UNIFORMS_BUILD || path.resolve(HERE, '..', '..', '.build', 'uniforms');
// The game archive stock art is read from (read only). Override with --archive or D3_ARCHIVE.
export const DEFAULT_ARCHIVE = process.env.D3_ARCHIVE || path.join(os.homedir(), 'Games', 'D3 Football', 'D3 Football', 'PS3_GAME', 'USRDIR', 'qkl_fe2ig.ast');
export const DONOR_DIR = path.join(BUILD, 'donor');     // extracted donor bigfiles + derived templates (EA art: not in git)
export const MASK_DIR = path.join(BUILD, 'masks');      // region masks + boxes.json
export const NUMBER_DIR = path.join(BUILD, 'numbers');  // harvested number sheets / name fonts
