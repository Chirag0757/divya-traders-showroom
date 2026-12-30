using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DivyaTraders.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddBusinessDivisionsAndTradeFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Brand",
                table: "Products",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "BrochurePdfUrl",
                table: "Products",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ExternalUrl",
                table: "Products",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "BusinessDivisionId",
                table: "Categories",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "BusinessDivisions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Slug = table.Column<string>(type: "nvarchar(140)", maxLength: 140, nullable: false),
                    Tagline = table.Column<string>(type: "nvarchar(240)", maxLength: 240, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1500)", maxLength: 1500, nullable: false),
                    ImageUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    IconName = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    ProductTemplateType = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Show360ByDefault = table.Column<bool>(type: "bit", nullable: false),
                    PrimarySpecLabel = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    SecondarySpecLabel = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    TertiarySpecLabel = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    IsFeatured = table.Column<bool>(type: "bit", nullable: false),
                    DisplayOrder = table.Column<int>(type: "int", nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BusinessDivisions", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Categories_BusinessDivisionId",
                table: "Categories",
                column: "BusinessDivisionId");

            migrationBuilder.CreateIndex(
                name: "IX_BusinessDivisions_Slug",
                table: "BusinessDivisions",
                column: "Slug",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Categories_BusinessDivisions_BusinessDivisionId",
                table: "Categories",
                column: "BusinessDivisionId",
                principalTable: "BusinessDivisions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Categories_BusinessDivisions_BusinessDivisionId",
                table: "Categories");

            migrationBuilder.DropTable(
                name: "BusinessDivisions");

            migrationBuilder.DropIndex(
                name: "IX_Categories_BusinessDivisionId",
                table: "Categories");

            migrationBuilder.DropColumn(
                name: "Brand",
                table: "Products");

            migrationBuilder.DropColumn(
                name: "BrochurePdfUrl",
                table: "Products");

            migrationBuilder.DropColumn(
                name: "ExternalUrl",
                table: "Products");

            migrationBuilder.DropColumn(
                name: "BusinessDivisionId",
                table: "Categories");
        }
    }
}
