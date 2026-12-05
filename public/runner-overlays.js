const lifetime = 1050;
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
const pin = (element, point, dy = 0) => {
  element.style.left = `${clamp(point.x,10,90)}%`;
  element.style.top = `${clamp(point.y+dy,12,95)}%`;
};

export function runnerOverlays(layer) {
  const allies = layer.querySelector('.runner-team');
  const enemies = layer.querySelector('.runner-enemies');
  const troopCount = allies.querySelector('b');
  const droneCount = enemies.querySelector('b');
  const joining = allies.querySelector('small');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const effects = [];
  const forecast = layer.querySelector('.runner-forecasts');
  const labels = Array.from({length:4},()=>forecast.appendChild(document.createElement('span')));
  const pods=layer.querySelector('.runner-pod-labels');
  const podLabels=Array.from({length:8},()=>pods.appendChild(document.createElement('span')));
  let lastEnemy;

  function change(amount, distance, x, enemy = false, impactZ = 0) {
    if (!amount) return;
    const element = document.createElement('span');
    element.className = 'runner-delta';
    element.dataset.kind = amount > 0 ? 'gain' : 'loss';
    element.textContent = `${amount > 0 ? '+' : '−'}${Math.abs(amount)}`;
    element.setAttribute('aria-hidden','true');
    layer.append(element);
    effects.push({ element, gain: amount > 0, enemy, distance, x, impactZ, age: 0 });
  }

  return {
    change,
    clear() {
      effects.forEach(effect => effect.element.remove());
      effects.length = 0;
      lastEnemy = null;
    },
    advance(dt) {
      for (let i=effects.length-1;i>=0;i--) {
        effects[i].age += dt;
        if (effects[i].age < lifetime) continue;
        effects[i].element.remove();
        effects.splice(i,1);
      }
    },
    impacts(distance) {
      return effects.filter(effect => !effect.enemy).slice(-3).map(effect => ({
        x: effect.x, z: distance-effect.distance+effect.impactZ,
        gain: effect.gain, life: effect.age/lifetime
      }));
    },
    render(points, troops, drones, pending, active) {
      layer.hidden = !active;
      if (!active) return;
      labels.forEach((element,index)=>{
        const sign=points.previews?.[index];
        element.hidden=!sign || sign.at.y<13;
        if (element.hidden) return;
        const name=String(sign.value);
        if (element.textContent!==name) element.textContent=name;
        element.style.setProperty('--forecast-scale',sign.scale);
        pin(element,sign.at);
      });
      podLabels.forEach((element,index)=>{
        const label=points.podLabels?.[index];
        element.hidden=!label || label.at.y<14 || label.at.y>97;
        if (element.hidden) return;
        const value=`+${label.amount}`;
        if (element.textContent!==value || element.dataset.lane!==String(label.lane)) {
          element.textContent=value;
          element.dataset.lane=label.lane;
          element.setAttribute('aria-label',`${label.amount} refuerzos en el carril ${label.lane}`);
        }
        pin(element,label.at);
      });
      const total = String(troops);
      if (troopCount.textContent !== total) troopCount.textContent = total;
      const onTheWay = `+${pending} en camino`;
      if (joining.textContent !== onTheWay) joining.textContent = onTheWay;
      joining.hidden = !pending;
      const team = points.team ?? { x: 50, y: 58 };
      const allySide = team.x > 63 ? -1 : 1;
      pin(allies,team);

      const enemy = points.enemy;
      if (enemy) lastEnemy = enemy;
      enemies.hidden = !enemy || !drones;
      if (!enemies.hidden) {
        const enemyCount = String(drones);
        if (droneCount.textContent !== enemyCount) droneCount.textContent = enemyCount;
        const close = Math.abs(team.y-enemy.y) < 11 && Math.abs(team.x-enemy.x) < 27;
        pin(enemies,close ? { x: enemy.x + (team.x < 51 ? 18 : -18), y: enemy.y - 7 } : enemy);
      }
      effects.forEach(({ element,enemy: hostile,age,gain }) => {
        const t = age/lifetime;
        const anchor = hostile ? lastEnemy ?? team : team;
        const side = hostile ? -allySide : allySide;
        pin(element,{ x: anchor.x + side*(13+t*3), y: anchor.y },gain ? 0 : 7);
        element.style.setProperty('--lift', `${reduced.matches ? 0 : Math.round(34*t)}px`);
        element.style.opacity = String(clamp((1-t)*2.1,0,1));
      });
    }
  };
}
