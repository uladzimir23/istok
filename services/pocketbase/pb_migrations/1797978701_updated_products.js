/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4092854851")

  // update field
  collection.fields.addAt(3, new Field({
    "hidden": false,
    "id": "select123456789",
    "maxSelect": 1,
    "name": "subcategory",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "komody",
      "stoly",
      "stelazhi",
      "shkafy",
      "spalnya",
      "тахты",
      "тахты",
      "тахты"
    ]
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4092854851")

  // update field
  collection.fields.addAt(3, new Field({
    "hidden": false,
    "id": "select123456789",
    "maxSelect": 1,
    "name": "subcategory",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "komody",
      "stoly",
      "stelazhi",
      "shkafy",
      "spalnya",
      "тахты",
      "тахты"
    ]
  }))

  return app.save(collection)
})
