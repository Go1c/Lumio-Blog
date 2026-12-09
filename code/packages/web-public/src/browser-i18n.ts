import { dictionaries, commentNames, type MessageKey } from '@opennote/ui/ssg';

const keys = [
  'clear', 'startSearch', 'searching', 'searchFailed', 'resultCount', 'noMatches', 'tags', 'notes',
  'articles', 'untitled', 'minutes', 'views', 'resultIndex', 'keywords', 'now', 'pending', 'writeFirst',
  'tooFast', 'postFailed', 'networkError', 'graphFailed', 'unknownError', 'emptyGraph', 'emptyNodes', 'misc',
  'noSearchMatches', 'wikiResults', 'blogResults', 'subscribeSent', 'subFailed', 'copy', 'copied',
] satisfies MessageKey[];

/** A shared, cacheable asset. Only browser controls need these messages. */
export function browserI18n(): string {
  const catalogs = Object.fromEntries(Object.entries(dictionaries).filter(([lang, dict]) => !lang.includes('-') || dict !== dictionaries[lang.split('-')[0]!])
    .map(([lang, messages]) => [lang.toLowerCase(), Object.fromEntries(keys.map((key) => [key, messages[key]]))]));
  return `(function(catalogs,names){
  var root=document.documentElement, tag=root.lang.toLowerCase(), lang=tag.split('-')[0];
  var messages=catalogs[tag] || catalogs[lang] || catalogs.en;
  window.lumioI18n={
    t:function(key,...args){return messages[key].replace(/\\{(\\d+)\\}/g,(_,i)=>String(args[i]));},
    names:names[tag] || names[lang] || names.en, prefix:root.dataset.prefix || '',
    params:function(){
      var params=new URLSearchParams();
      if(root.dataset.locale){params.set('lang',root.dataset.locale);params.set('prefix',root.dataset.prefix);}
      return params;
    }
  };
})(${JSON.stringify(catalogs)},${JSON.stringify(commentNames)});\n`;
}
