import {
    Model,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    CreationOptional,
} from "sequelize";

import { sequelize } from "../../config/database.js";

// The ERD defines type as a string; these values are a proposal
export const STOCK_MOVEMENT_TYPES = ["in", "out", "adjustment"] as const;

export type StockMovementType = (typeof STOCK_MOVEMENT_TYPES)[number];

export class StockMovement extends Model<
    InferAttributes<StockMovement>,
    InferCreationAttributes<StockMovement>
> {
    declare id: CreationOptional<number>;

    declare articleId: number;

    declare userId: number;

    declare type: string;

    declare quantity: number;

    declare reason: CreationOptional<string | null>;

    declare createdAt: CreationOptional<Date>;
}

StockMovement.init(
    {
        id: {
            type: DataTypes.INTEGER.UNSIGNED,
            autoIncrement: true,
            primaryKey: true,
        },

        articleId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },

        userId: {
            type: DataTypes.INTEGER.UNSIGNED,
            allowNull: false,
        },

        type: {
            type: DataTypes.STRING(30),
            allowNull: false,
        },

        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },

        reason: {
            type: DataTypes.STRING(255),
            allowNull: true,
        },

        createdAt: DataTypes.DATE,
    },
    {
        sequelize,

        tableName: "stock_movements",

        timestamps: true,

        updatedAt: false,
    }
);
