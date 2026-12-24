export const sample = {
  id: 'museum-studio',
  members: [
    {id:'lead',name:'Maya Chen',role:'Operations lead',kind:'human',managerId:null,
     responsibility:'Coordinate staffing and resolve workload conflicts across the three teams.',
     limit:'Exhibit text requires editorial approval.', capacity:40,committed:32},
    {id:'lighting',name:'Theo Brooks',role:'Lighting designer',kind:'human',managerId:'lead',
     responsibility:'Plan lighting for the gallery and coordinate installation.',
     limit:'Installation needs approval from the operations lead.',capacity:40,committed:38},
    {id:'editor',name:'Elena Ruiz',role:'exhibit-editor',kind:'human',managerId:'lead',
     responsibility:'Approve exhibit labels and request corrections from the writing team.',
     limit:'Gallery installation remains with operations.',capacity:32,committed:26},
    {id:'research',name:'Alex Kim',role:'Research lead',kind:'human',managerId:'lead',
     responsibility:'Research object histories and document sources for each caption.',
     limit:'Cannot publish exhibit labels.',capacity:32,committed:22},
    {id:'draft-bot',name:'Caption writer',role:'writer',kind:'agent',managerId:'editor',
     responsibility:'Draft captions from curator notes.',
     limit:'Cannot approve or publish captions.'},
    {id:'proof-bot',name:'Copy checker',role:'checker',kind:'agent',managerId:'editor',
     responsibility:'Check dates and spelling against curator notes. Send discrepancies to the exhibit editor.',
     limit:'Cannot edit source notes or publish labels.'}
  ]
}
