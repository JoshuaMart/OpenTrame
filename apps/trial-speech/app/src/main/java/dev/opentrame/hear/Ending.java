package dev.opentrame.hear;

import java.util.*;

/** Is the sentence over? Same rule as takes.ts in OpenTrame: the recognizer takes the noise of a finger for a whole sentence, so it cannot be the one to decide. */
class Ending {
  static final int TICK = 50, SILENCE = 1500, NOTHING = 8000, LONGEST = 15000;
  /** Levels go from 0 to 32767. */
  static final double QUIET = 160;
  final List<Double> levels = new ArrayList<>();

  /** One level every 50 ms. Null while it goes on, then why it stops. */
  String push(double level) {
    levels.add(level);
    double floor = 32767; for (double l : levels) if (l > 6) floor = Math.min(floor, l);
    double voice = Math.max(QUIET, floor * 3); int spoken = 0, last = -1;
    for (int i = 0; i < levels.size(); i++) if (levels.get(i) > voice) { spoken += TICK; last = i; }
    int time = levels.size() * TICK, quiet = (levels.size() - 1 - last) * TICK;
    if (time >= LONGEST) return "trop long";
    if (spoken >= 250) return quiet >= SILENCE ? "silence" : null;
    return time >= NOTHING ? "rien" : null;
  }
}
