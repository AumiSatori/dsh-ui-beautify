// DSH 0.2 tags each CSS module `data-plugin-css="<package>/<File>.module.css"`.
// DSH 0.3 tags it with `data-plugin="<package>"` and a source `data-path`.
export function hostStyleText(doc,module){
  const tagged=doc.querySelector(`style[data-plugin-css="${module}"]`)
  if(tagged)return tagged.textContent||''
  const cut=module.lastIndexOf('/')
  return doc.querySelector(`style[data-plugin="${module.slice(0,cut)}"][data-path$="${module.slice(cut)}"]`)?.textContent||''
}
