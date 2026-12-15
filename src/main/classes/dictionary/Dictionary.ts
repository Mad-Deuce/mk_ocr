import csv from 'csv-parser'
import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import stripBomStream from 'strip-bom-stream'
import { StepPartType } from '../../../shared/StepPart.types'

export type Dict = {
  devSingular: string
  devPlural: string
  placeSingular: string
  placePlural: string
  fastenerSingular: string
  fastenerPlural: string
  washerSingular: string
  washerPlural: string
}

class Dictionary {
  static dict: Map<string, Dict> = new Map()

  static async init(): Promise<void> {
    const csvPath = path.join(app.getAppPath(), 'resources', 'dict.csv')

    return new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(stripBomStream())
        .pipe(csv({ separator: ';' }))
        .on('data', (row) => {
          const { key, ...data } = row
          this.dict.set(key.toUpperCase(), data as Dict)
        })
        .on('end', resolve)
        .on('error', reject)
    })
  }

  static getValue = (key: string, stepPartType: StepPartType, isPlural: boolean): string => {
    const dictRecord = this.dict.get(key.toUpperCase())
    let result: string

    if (!dictRecord) {
      return key
    }

    switch (stepPartType) {
      case StepPartType.Dev:
        result = isPlural ? dictRecord.devPlural : dictRecord.devSingular
        break

      case StepPartType.Place:
        result = isPlural ? dictRecord.placePlural : dictRecord.placeSingular
        break

      case StepPartType.Fastener:
        result = isPlural ? dictRecord.fastenerPlural : dictRecord.fastenerSingular
        break

      case StepPartType.Washer:
        result = isPlural
          ? (dictRecord.washerPlural ?? dictRecord.devPlural)
          : (dictRecord.washerSingular ?? dictRecord.devSingular)
        break

      default:
        result = key
    }
    if (result == '') {
      result = key
    }
    return result
  }

  static get(key: string): Dict | undefined {
    return this.dict.get(key)
  }
}

export default Dictionary
