/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4092854851")

  // add field: sections — массив {title, body} для вкладки «О модели»
  collection.fields.addAt(11, new Field({
    "hidden": false,
    "id": "json1234567890",
    "maxSize": 2000000,
    "name": "sections",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "json"
  }))

  // add field: pricingTiers — прайс-ступени [{slug, label, priceByn, description?}]
  collection.fields.addAt(12, new Field({
    "hidden": false,
    "id": "json0987654321",
    "maxSize": 2000000,
    "name": "pricingTiers",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "json"
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4092854851")

  collection.fields.removeById("json1234567890")
  collection.fields.removeById("json0987654321")

  return app.save(collection)
})
