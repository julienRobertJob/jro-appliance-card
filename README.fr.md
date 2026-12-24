# JRO Appliance Card

[![Version](https://img.shields.io/github/v/release/julienRobertJob/jro-appliance-card?style=for-the-badge)](https://github.com/julienRobertJob/jro-appliance-card/releases)
[![Licence: MIT](https://img.shields.io/badge/Licence-MIT-lightgrey.svg?style=for-the-badge)](LICENSE)
[![Checks](https://img.shields.io/github/actions/workflow/status/julienRobertJob/jro-appliance-card/validate.yml?style=for-the-badge&label=checks)](https://github.com/julienRobertJob/jro-appliance-card/actions/workflows/validate.yml)

Une carte compacte pour Home Assistant qui suit un lave-linge, un sèche-linge ou un lave-vaisselle à partir d'une prise qui mesure la puissance. Cousine de la [jro-room-card](https://github.com/julienRobertJob/jro-room-card) : même disposition, mêmes badges.

Aucune dépendance : ni Mushroom, ni card_mod.

[English](README.md)

[![HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=julienRobertJob&repository=jro-appliance-card&category=plugin)

![Les quatre états, thème sombre](docs/images/appliance-states-dark-desktop.png)

## Fonctionnalités

- **Trois appareils**, chacun avec son icône animée pendant le cycle.
- **État lisible d'un coup d'œil** : en cours, terminé, à l'arrêt, prise coupée.
- **Durée, puissance et heure de départ** pendant le cycle, **heure de fin** ensuite.
- **Halo et filet** pendant le cycle (`halo: false` pour retirer le halo).
- **Courbe de puissance** en option.
- **Sans risque** : toucher la carte ouvre les détails et ne coupe jamais la prise.
- Éditeur visuel, français et anglais, thèmes clair et sombre, `prefers-reduced-motion`.

## États

| État | Couleur | Grande valeur | Badges |
|---|---|---|---|
| En cours | bleu `#008cff` | durée | puissance, heure de départ |
| Terminé | vert `#2e9e5b` | heure de fin | Fini |
| Arrêt | gris du thème | Arrêt | aucun |
| Prise coupée | gris du thème | Coupée | aucun |

![Thème clair](docs/images/appliance-states-light-desktop.png)

![Avec la courbe](docs/images/appliance-graph-dark-desktop.png)

![Sur téléphone](docs/images/appliance-states-dark-phone.png)

## Installation

### HACS (recommandé)

Utilise le bouton en haut de la page, ou ajoute `https://github.com/julienRobertJob/jro-appliance-card` comme dépôt personnalisé de type **Tableau de bord**, télécharge la carte puis recharge le navigateur.

### Manuelle

Copie `jro-appliance-card.js` dans `/config/www/`, ajoute la ressource `/local/jro-appliance-card.js` (**Module JavaScript**) et recharge.

## Utilisation

```yaml
type: custom:jro-appliance-card
appliance: washer
power: sensor.washer_power
switch: switch.washer
running: input_boolean.washer_running
```

Seul `power` est obligatoire. Voir [`examples/`](examples).

## Options

| Option | Défaut | Description |
|---|---|---|
| `power` | **obligatoire** | Capteur de puissance, en W. |
| `appliance` | `washer` | `washer`, `dryer` ou `dishwasher`. |
| `name` | nom de l'appareil | Nom affiché. |
| `running` | – | `input_boolean` actif pendant le cycle. |
| `switch` | – | La prise, pour afficher « Coupée ». |
| `threshold` | `1` | Seuil en W, utilisé seulement sans `running`. |
| `done_hours` | `3` | Durée d'affichage de « Terminé ». |
| `halo` | `true` | Halo pendant le cycle. |
| `graph` | `false` | Courbe de puissance. |
| `graph_hours` | `3` | Heures dans la courbe. |

L'éditeur visuel ne propose pas `threshold`, `done_hours` ni `graph_hours`.

## Détecter la fin de cycle

La carte affiche l'état, elle ne le détecte pas à ta place. Les pauses d'un lavage font retomber la puissance : utilise un `input_boolean`, allumé par une automatisation au démarrage et éteint ainsi (valeurs à adapter à ta machine) :

```yaml
triggers:
  - trigger: numeric_state
    entity_id: sensor.washer_power
    below: 5
    for: "00:05:00"
conditions:
  - condition: state
    entity_id: input_boolean.washer_running
    state: "on"
actions:
  - action: input_boolean.turn_off
    target:
      entity_id: input_boolean.washer_running
```

## Limites

- Sans `running`, ni durée ni heure de fin, et l'état suit les pauses du cycle.
- Après un redémarrage de Home Assistant, la durée repart à zéro.
- « Terminé » exige plus de 10 W mesurés dans les 90 minutes avant la fin, dans la période de `graph_hours`.
- Sèche-linge et lave-vaisselle ne sont **pas encore testés** sur de vrais appareils.

## Dépannage

**Custom element doesn't exist** : vérifie la ressource, puis vide le cache (Ctrl+F5, ou cache de l'interface dans l'app mobile).

**La carte reste « En cours »** : le `running` est resté allumé ; regarde les traces de ton automatisation.

## Développement

Un seul fichier, sans build. Captures : [`tools/screenshots`](tools/screenshots/README.md). Publication : [`RELEASING.md`](RELEASING.md).

## Licence

[MIT](LICENSE)
