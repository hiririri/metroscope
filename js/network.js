/* Illustrative, deliberately simplified topology; NOT a routing dataset.
 * Each line is a chain of sample stations. Branches and exact interchanges are not modeled. */
(function(g){const lines=[
['1','#ffcf35','MP 05',12,[[12,290,'La Défense'],[67,290,'Étoile'],[111,246,'Concorde'],[215,246,'Châtelet'],[300,246,'Bastille'],[348,294,'Nation'],[400,294,'Vincennes']]],
['2','#528cf1','MF 01',4,[[12,220,'Porte Dauphine'],[67,165,'Étoile'],[167,165,'Pigalle'],[274,165,'Belleville'],[348,239,'Père Lachaise'],[348,294,'Nation']]],
['3','#b7b45a','MF 67',0,[[10,104,'Levallois'],[62,156,'Villiers'],[126,220,'Saint-Lazare'],[245,220,'République'],[350,220,'Gallieni']]],
['3bis','#88cfe4','MF 67',0,[[327,220,'Gambetta'],[327,182,'Pelleport'],[366,143,'Porte des Lilas']]],
['4','#e16ac6','MP 14',10,[[190,43,'Clignancourt'],[190,170,'Barbès'],[215,195,'Gare du Nord'],[215,246,'Châtelet'],[215,310,'Odéon'],[157,368,'Montparnasse'],[157,535,'Bagneux']]],
['5','#ff9851','MF 01',3,[[388,62,'Bobigny'],[299,151,'Jaurès'],[260,190,'Gare du Nord'],[260,265,'République'],[300,305,'Bastille'],[256,349,'Austerlitz'],[256,424,'Place d’Italie']]],
['6','#82e1ac','MP 89',18,[[67,165,'Étoile'],[67,312,'Trocadéro'],[111,356,'Bir-Hakeim'],[157,402,'Montparnasse'],[256,402,'Place d’Italie'],[302,356,'Bercy'],[348,310,'Nation']]],
['7','#f7a8c8','MF 77',0,[[305,38,'La Courneuve'],[258,85,'Crimée'],[258,162,'Louis Blanc'],[170,250,'Opéra'],[170,296,'Châtelet'],[256,382,'Place d’Italie'],[256,535,'Villejuif / Ivry']]],
['7bis','#86d9b4','MF 88',0,[[258,162,'Louis Blanc'],[288,132,'Jaurès'],[342,132,'Botzaris'],[357,117,'Pré Saint-Gervais']]],
['8','#dba9e8','MF 77',5,[[10,470,'Balard'],[88,392,'Commerce'],[88,289,'Invalides'],[135,242,'Concorde'],[268,242,'République'],[331,305,'Bastille'],[397,371,'Créteil']]],
['9','#d3de52','MF 01',8,[[4,413,'Pont de Sèvres'],[40,377,'Trocadéro'],[40,253,'Alma'],[114,179,'Saint-Augustin'],[253,179,'Grands Boulevards'],[397,323,'Montreuil']]],
['10','#e3b543','MF 19',0,[[5,436,'Boulogne'],[106,436,'Javel'],[165,377,'Duroc'],[237,377,'Odéon'],[277,337,'Austerlitz']]],
['11','#bf9676','MP 14',2,[[215,246,'Châtelet'],[272,189,'République'],[337,189,'Belleville'],[397,129,'Rosny']]],
['12','#36b98f','MF 67',0,[[163,38,'Aubervilliers'],[163,133,'Marcadet'],[126,170,'Saint-Lazare'],[126,339,'Solférino'],[70,395,'Montparnasse'],[70,535,'Mairie d’Issy']]],
['13','#8fe0ff','MF 77',24,[[79,33,'Saint-Denis / Asnières'],[79,107,'La Fourche'],[126,154,'Place de Clichy'],[126,220,'Saint-Lazare'],[126,282,'Invalides'],[157,313,'Duroc'],[157,368,'Montparnasse'],[108,417,'Gaîté'],[108,535,'Châtillon']]],
['14','#b887ff','MP 14',38,[[113,27,'Saint-Denis Pleyel'],[113,107,'Porte de Clichy'],[149,143,'Pont Cardinet'],[149,220,'Saint-Lazare'],[215,286,'Châtelet'],[264,286,'Gare de Lyon'],[302,324,'Bercy'],[302,424,'Olympiades'],[362,484,'Maison Blanche'],[362,550,'Aéroport d’Orly']]]
].map(([n,c,model,seed,p])=>({n,c,model,seed,p}));g.MetroNetwork=lines;if(typeof module!=='undefined')module.exports=lines})(globalThis);
