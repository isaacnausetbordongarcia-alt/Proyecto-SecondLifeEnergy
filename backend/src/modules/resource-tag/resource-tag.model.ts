import { Model, DataTypes, InferAttributes, InferCreationAttributes } from "sequelize";
import { sequelize } from "../../config/database.js";

export class ResourceTag extends Model<
    InferAttributes<ResourceTag>,
    InferCreationAttributes<ResourceTag>
> {
    declare resourceId: number;
    declare tagId: number;
}

ResourceTag.init(
    {
        resourceId: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            allowNull: false,
            references: { model: "resources", key: "id" },
            onDelete: "CASCADE",
        },
        tagId: {
            type: DataTypes.INTEGER.UNSIGNED,
            primaryKey: true,
            allowNull: false,
            references: { model: "tags", key: "id" },
            onDelete: "CASCADE",
        },
    },
    {
        sequelize,
        tableName: "resource_tags",
        timestamps: false,
    }
);