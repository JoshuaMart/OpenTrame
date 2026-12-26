<script setup>
import { data } from './notions.data.ts'
</script>

# Notions d’anglais

Tout ce que le cours doit couvrir, de A1 à B2 : **{{ data.total }} notions**, dont **{{ data.ready }} avec des leçons**, en gras ci-dessous.

::: warning Niveaux estimés
Cette liste a été écrite et relue avec l’IA. Aucun professeur ne l’a encore validée. Elle s’appuie sur le CEFR-J Grammar Profile comme repère.
:::

<div v-for="l in data.levels" :key="l.level">
  <h2 :id="l.level.toLowerCase()">{{ l.level }}</h2>
  <table>
    <thead><tr><th>Thème</th><th>Notions</th></tr></thead>
    <tbody>
      <tr v-for="t in l.themes" :key="t.title">
        <td>{{ t.title }}</td>
        <td><template v-for="(s, i) in t.skills" :key="s.title"><template v-if="i"> · </template><strong v-if="s.ready">{{ s.title }}</strong><template v-else>{{ s.title }}</template></template></td>
      </tr>
    </tbody>
  </table>
</div>

## Source

*The CEFR-J Grammar Profile Version 20180315.* Compiled by Yukio Tono, Tokyo University of Foreign Studies. Retrieved from [cefr-j.org](http://www.cefr-j.org/download.html) on 26/12/2026.

Pour modifier la liste : `content/courses/english-fr/course.yaml`. Cette page se met à jour seule.
