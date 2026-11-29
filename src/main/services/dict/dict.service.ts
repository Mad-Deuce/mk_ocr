import csv from 'csv-parser'
import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import stripBomStream from 'strip-bom-stream'
import { StepPartType } from '../../../shared/types'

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
          this.dict.set(key, data as Dict)
        })
        .on('end', resolve)
        .on('error', reject)
    })
  }

  static getValue = (key: string, stepPartType: StepPartType, isPlural: boolean): string => {
    const dictRecord = this.dict.get(key)

    if (!dictRecord) {
      return key
    }
    switch (stepPartType) {
      case StepPartType.Dev:
        return isPlural ? dictRecord.devPlural : dictRecord.devSingular

      case StepPartType.Place:
        return isPlural ? dictRecord.placePlural : dictRecord.placeSingular

      case StepPartType.Fastener:
        return isPlural ? dictRecord.fastenerPlural : dictRecord.fastenerSingular

      case StepPartType.Washer:
        return isPlural
          ? !dictRecord.washerPlural
            ? dictRecord.washerPlural
            : dictRecord.devPlural
          : !dictRecord.washerSingular
            ? dictRecord.washerSingular
            : dictRecord.devSingular

      default:
        return key
    }
  }

  static get(key: string): Dict | undefined {
    return this.dict.get(key)
  }
}

export default Dictionary
